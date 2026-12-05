"""Pruebas de los esquemas Pydantic de entrada."""
import json
import unittest
from pathlib import Path

from pydantic import ValidationError

from backend.schemas import SolicitudCompartir, SolicitudHorarios

ROOT = Path(__file__).resolve().parents[1]


class SchemaTests(unittest.TestCase):
    def payload(self):
        return {
            'materias': json.loads((ROOT / 'backend/examples/materias.json').read_text(encoding='utf-8')),
            'nrcs': ['10001', '10003'],
            'config': {'minMaterias': 2, 'maxMaterias': 2},
        }

    def share_payload(self):
        return {
            'schedule_data': {
                'metadata': {
                    'version': '1.0',
                    'fechaCreacion': '2026-11-24T12:00:00Z',
                    'aplicacion': '¿Qué Horario Elijo?',
                    'combinacionNumero': 1,
                    'totalCombinaciones': 3,
                },
                'horario': {
                    'totalMaterias': 1,
                    'materias': [
                        {
                            'id': 1,
                            'nrc': '10001',
                            'nombre': 'ALGORITMOS',
                            'profesor': 'ANA LOPEZ',
                            'bloques': [
                                {
                                    'dia': 'L',
                                    'nombreDia': 'Lunes',
                                    'inicio': '09:00',
                                    'fin': '10:00',
                                    'salon': 'A101',
                                }
                            ],
                        }
                    ],
                },
            }
        }

    def test_complete_catalog_is_accepted(self):
        self.assertEqual(8, len(SolicitudHorarios.model_validate(self.payload()).materias))

    def test_bad_ranges_and_selections_are_rejected(self):
        for scenario in ['min', 'unknown', 'duplicate', 'empty', 'too_many', 'repeated_catalog', 'hour_window']:
            payload = self.payload()
            if scenario == 'min':
                payload['config']['minMaterias'] = 3
            if scenario == 'unknown':
                payload['nrcs'] = ['99999']
            if scenario == 'duplicate':
                payload['nrcs'] = ['10001', '10001']
            if scenario == 'empty':
                payload['materias'][0]['horario'] = ''
            if scenario == 'too_many':
                payload['config']['maxMaterias'] = 3
            if scenario == 'repeated_catalog':
                payload['materias'].append(payload['materias'][0])
            if scenario == 'hour_window':
                payload['config']['restricciones'] = {'L': {'horaInicio': '12:00', 'horaFin': '09:00'}}
            with self.subTest(scenario=scenario), self.assertRaises(ValidationError):
                SolicitudHorarios.model_validate(payload)

    def test_grouped_days_pass_validation(self):
        payload = self.payload()
        payload['materias'][0]['horario'] = 'LJ 09:00-10:00 | A1'
        self.assertEqual('LJ 09:00-10:00 | A1', SolicitudHorarios.model_validate(payload).materias[0].horario)

    def test_horario_and_shared_block_allow_optional_salon(self):
        payload = self.payload()
        payload['materias'][0]['horario'] = 'L 07:00-07:59\nMV 07:00-08:59'
        parsed_req = SolicitudHorarios.model_validate(payload)
        self.assertEqual('L 07:00-07:59\nMV 07:00-08:59', parsed_req.materias[0].horario)

        share = self.share_payload()
        share['schedule_data']['horario']['materias'][0]['bloques'][0]['salon'] = ''
        parsed_share = SolicitudCompartir.model_validate(share)
        self.assertEqual('', parsed_share.schedule_data.horario.materias[0].bloques[0].salon)

        del share['schedule_data']['horario']['materias'][0]['bloques'][0]['salon']
        parsed_omitted = SolicitudCompartir.model_validate(share)
        self.assertEqual('', parsed_omitted.schedule_data.horario.materias[0].bloques[0].salon)

    def test_share_schedule_validates_structure_and_strips_extra_fields(self):
        payload = self.share_payload()
        payload['schedule_data']['basura'] = 'x' * 10_000
        parsed = SolicitudCompartir.model_validate(payload).schedule_data.model_dump()
        self.assertNotIn('basura', parsed)

        bad = self.share_payload()
        bad['schedule_data']['horario']['materias'][0]['bloques'][0]['inicio'] = '12:00'
        with self.assertRaises(ValidationError):
            SolicitudCompartir.model_validate(bad)


if __name__ == '__main__':
    unittest.main()
