"""Pruebas del generador de horarios y del parser de texto."""
import json
import unittest
from pathlib import Path

import pandas as pd

from backend.extraer_pdf import parsear_linea_horario, separar_lineas_por_nrc
from backend.generar_horarios import (
    calcular_horas_estancia_dia,
    cumple_restricciones_dia,
    generar_combinaciones,
    hay_conflicto,
    parsear_horario,
)

ROOT = Path(__file__).resolve().parents[1]


class ScheduleTests(unittest.TestCase):
    def setUp(self):
        self.rows = json.loads((ROOT / 'backend/examples/materias.json').read_text(encoding='utf-8'))
        self.frame = pd.DataFrame(self.rows)

    def generate(self, nrcs, minimum, maximum, **options):
        return generar_combinaciones(self.frame, nrcs, {
            'minMaterias': minimum,
            'maxMaterias': maximum,
            'maxHorasEstancia': options.pop('maxHorasEstancia', 24),
            **options,
        })

    def test_grouped_days_expand_and_conflict_with_single_day(self):
        grouped = parsear_horario('LJ 09:00-10:00 | A1')
        self.assertEqual(['L', 'J'], [b['dia'] for b in grouped])
        self.assertTrue(hay_conflicto(grouped, parsear_horario('J 09:30-10:30 | B2')))

    def test_adjacent_intervals_are_allowed(self):
        self.assertFalse(hay_conflicto(parsear_horario('L 09:00-10:00 | A'), parsear_horario('L 10:00-11:00 | B')))

    def test_same_time_on_different_days_is_allowed(self):
        self.assertFalse(hay_conflicto(parsear_horario('L 09:00-10:00 | A'), parsear_horario('A 09:00-10:00 | B')))

    def test_malformed_and_empty_blocks_are_rejected(self):
        for value in [
            '',
            'sin horario',
            'X 09:00-10:00 | A',
            'L 10:00-09:00 | A',
            'L 25:00-26:00 | A',
            'L 9:00-10:00 | A',
            'LL 09:00-10:00 | A',
            'L 09:00-10:00 | ',
        ]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                parsear_horario(value)

    def test_disabled_day_and_out_of_window_are_rejected(self):
        blocks = parsear_horario('L 09:00-10:00 | A')
        for restriction in [
            {'L': {'habilitado': False, 'horaInicio': '07:00', 'horaFin': '22:00'}},
            {'L': {'habilitado': True, 'horaInicio': '09:30', 'horaFin': '22:00'}},
            {'A': {'habilitado': True, 'horaInicio': '07:00', 'horaFin': '22:00'}},
        ]:
            self.assertFalse(cumple_restricciones_dia(blocks, restriction))

    def test_no_duplicate_subject_with_two_sections(self):
        self.assertEqual([], self.generate(['10001', '10002'], 2, 2))

    def test_subject_names_ignore_case_and_extra_spaces(self):
        self.frame.loc[self.frame['nrc'] == '10002', 'materia'] = ' Algoritmos  '
        self.assertEqual([], self.generate(['10001', '10002'], 2, 2))

    def test_conflicting_courses_have_no_solution(self):
        self.assertEqual([], self.generate(['10001', '10003'], 2, 2))

    def test_exact_solution_set_for_two_subjects(self):
        result = self.generate(['10001', '10002', '10003', '10004'], 2, 2)
        pairs = {frozenset(m['nrc'] for m in combo) for combo in result}
        self.assertEqual({frozenset(p) for p in [('10001', '10004'), ('10002', '10003'), ('10002', '10004')]}, pairs)

    def test_campus_stay_counts_gaps_and_rejects_over_limit(self):
        blocks = parsear_horario('L 09:00-10:00 | A\nL 13:00-14:00 | A')
        self.assertEqual(5, calcular_horas_estancia_dia(blocks, 'L'))
        self.assertEqual([], self.generate(['10001', '10008'], 2, 2, maxHorasEstancia=2))

    def test_result_limit_fails_explicitly_instead_of_truncating(self):
        with self.assertRaises(ValueError):
            generar_combinaciones(
                self.frame,
                ['10001', '10002'],
                {'minMaterias': 1, 'maxMaterias': 1},
                max_resultados=1,
            )

    def test_input_dataframe_is_not_mutated(self):
        original = self.frame.copy(deep=True)
        self.generate(['10001'], 1, 1)
        pd.testing.assert_frame_equal(original, self.frame)


class TextParserTests(unittest.TestCase):
    def test_complete_pdf_row_is_parsed(self):
        row = parsear_linea_horario('10001 ICCS 101 ALGORITMOS 001 LJ 0900-1000 ANA LOPEZ A101 -')
        self.assertEqual('10001', row['nrc'])
        self.assertEqual('ALGORITMOS', row['materia'])
        self.assertEqual('LJ', row['dia'])
        self.assertEqual('ANA LOPEZ', row['profesor'])

    def test_unrecognized_rows_are_skipped(self):
        self.assertIsNone(parsear_linea_horario('tabla sin formato compatible'))

    def test_rows_with_impossible_hours_are_skipped(self):
        for rango in ['1100-1260', '2400-2459', '1100-1000']:
            with self.subTest(rango=rango):
                self.assertIsNone(parsear_linea_horario(f'10001 ICCS 101 ALGORITMOS 001 L {rango} ANA LOPEZ A101 -'))

    def test_professor_with_dieresis_keeps_columns_aligned(self):
        row = parsear_linea_horario('10001 ICCS 101 ALGORITMOS 001 L 0900-1000 JOSÉ GÜEMES A101 -')
        self.assertEqual('JOSÉ GÜEMES', row['profesor'])
        self.assertEqual('A101', row['salon'])

    def test_joined_rows_are_separated_by_nrc(self):
        text = (
            '10001 ICCS 101 ALGORITMOS 001 L 0900-1000 ANA LOPEZ A101 -\n'
            '10002 ICCS 102 REDES 001 A 1000-1100 ANA LOPEZ B1 -'
        )
        self.assertEqual(2, len(separar_lineas_por_nrc(text)))


if __name__ == '__main__':
    unittest.main()
