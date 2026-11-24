"""Pruebas de integración de la API FastAPI (PDF, generación y persistencia opcional)."""
import copy
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

from backend import storage
from backend.app import app

ROOT = Path(__file__).resolve().parents[1]
client = TestClient(app)


class ApiTests(unittest.TestCase):
    def payload(self):
        rows = client.get('/example').json()['data']
        return {
            'materias': rows,
            'nrcs': ['10001', '10002', '10003', '10004'],
            'config': {'minMaterias': 2, 'maxMaterias': 2, 'maxHorasEstancia': 10},
        }

    def share_payload(self):
        return {
            'schedule_data': {
                'metadata': {'version': '1.0'},
                'horario': {
                    'totalMaterias': 1,
                    'materias': [
                        {
                            'id': 1,
                            'nrc': '10001',
                            'nombre': 'ALGORITMOS',
                            'profesor': 'ANA LOPEZ',
                            'bloques': [
                                {'dia': 'L', 'inicio': '09:00', 'fin': '10:00', 'salon': 'A101'}
                            ],
                        }
                    ],
                },
            }
        }

    def test_health(self):
        response = client.get('/health')
        self.assertEqual(200, response.status_code)
        self.assertEqual('ok', response.json()['status'])

    def test_example_generates_expected_three_schedules(self):
        response = client.post('/generar-horarios/', json=self.payload())
        self.assertEqual(200, response.status_code)
        self.assertEqual('success', response.json()['status'])
        self.assertEqual(3, response.json()['total'])

    def test_empty_result_returns_warning_status(self):
        body = self.payload()
        body['nrcs'] = ['10001', '10003']  # Chocan en LJ 09:00-10:00
        response = client.post('/generar-horarios/', json=body)
        self.assertEqual(200, response.status_code)
        self.assertEqual('warning', response.json()['status'])
        self.assertEqual([], response.json()['data'])

    def test_invalid_range_and_unknown_nrc_are_rejected(self):
        for scenario in ['range', 'unknown', 'duplicate', 'empty']:
            body = copy.deepcopy(self.payload())
            if scenario == 'range':
                body['config']['minMaterias'] = 3
            if scenario == 'unknown':
                body['nrcs'] = ['99999']
            if scenario == 'duplicate':
                body['nrcs'] = ['10001', '10001']
            if scenario == 'empty':
                body['materias'][0]['horario'] = ''
            with self.subTest(scenario=scenario):
                res = client.post('/generar-horarios/', json=body)
                self.assertEqual(422, res.status_code)
                self.assertEqual('error', res.json()['status'])

    def test_pdf_fixture_round_trip(self):
        data = (ROOT / 'public/examples/horarios-ejemplo.pdf').read_bytes()
        response = client.post('/upload-pdf/', files={'file': ('../untrusted.pdf', data, 'application/pdf')})
        self.assertEqual(200, response.status_code, response.text)
        rows = response.json()['data']
        self.assertEqual(8, len(rows))
        self.assertEqual(0, response.json()['omitidas'])
        self.assertEqual('LJ 09:00-10:00 | A101', rows[0]['horario'])
        body = self.payload()
        body['materias'] = rows
        self.assertEqual(3, client.post('/generar-horarios/', json=body).json()['total'])

    def test_validation_errors_are_short_text_with_message_and_detail(self):
        body = self.payload()
        body['config']['minMaterias'] = 3
        res = client.post('/generar-horarios/', json=body).json()
        self.assertEqual('El mínimo de materias no puede superar el máximo.', res['detail'])
        self.assertEqual(res['detail'], res['message'])

        body = self.payload()
        body['materias'][0]['nrc'] = 'abc'
        detail = client.post('/generar-horarios/', json=body).json()['detail']
        self.assertIsInstance(detail, str)
        self.assertIn('materias.0.nrc', detail)
        self.assertLess(len(detail), 200)

    def test_max_counts_subjects_case_insensitively(self):
        body = self.payload()
        body['materias'][1]['materia'] = 'algoritmos'
        body['nrcs'] = ['10001', '10002']
        self.assertEqual(422, client.post('/generar-horarios/', json=body).status_code)

    def test_pdf_with_bad_row_keeps_valid_rows_and_reports_skipped(self):
        import pymupdf

        doc = pymupdf.open()
        page = doc.new_page(width=842, height=595)
        page.insert_text((30, 60), '10001 ICCS 101 ALGORITMOS 001 LJ 0900-1000 ANA LOPEZ A101 -', fontsize=9)
        page.insert_text((30, 80), '10002 ICCS 102 REDES 001 M 1100-1260 MARIO DIAZ D404 -', fontsize=9)
        response = client.post('/upload-pdf/', files={'file': ('mixed.pdf', doc.tobytes(), 'application/pdf')})
        self.assertEqual(200, response.status_code, response.text)
        self.assertEqual(['10001'], [row['nrc'] for row in response.json()['data']])
        self.assertEqual(1, response.json()['omitidas'])

    def test_invalid_and_oversized_pdf_are_rejected(self):
        self.assertEqual(422, client.post('/upload-pdf/', files={'file': ('bad.pdf', b'not a pdf')}).status_code)
        self.assertEqual(
            413,
            client.post('/upload-pdf/', files={'file': ('big.pdf', b'%PDF-' + b'x' * (4 * 1024 * 1024))}).status_code,
        )

    def test_requests_do_not_reuse_other_users_catalog(self):
        self.assertEqual(
            422,
            client.post('/generar-horarios/', json={'nrcs': ['10001'], 'config': {'minMaterias': 1, 'maxMaterias': 1}}).status_code,
        )

    def test_stats_and_share_work_gracefully_without_supabase(self):
        with patch.object(storage, '_obtener_cliente', return_value=None):
            stats = client.get('/stats/exports')
            self.assertEqual(200, stats.status_code)
            self.assertFalse(stats.json()['enabled'])
            self.assertEqual(0, stats.json()['total_exports'])

            inc = client.post('/stats/increment-export')
            self.assertEqual(200, inc.status_code)
            self.assertFalse(inc.json()['enabled'])

            share = client.post('/share-schedule', json=self.share_payload())
            self.assertEqual(503, share.status_code)
            self.assertEqual('error', share.json()['status'])

    def test_share_schedule_rejects_invalid_uuid_and_handles_storage_states(self):
        bad_id = client.get('/shared-schedule/not-a-uuid')
        self.assertEqual(400, bad_id.status_code)

        valid_uuid = '11111111-1111-4111-8111-111111111111'
        with patch.object(storage, 'obtener_horario_compartido', side_effect=storage.ShareNotFoundError('No encontrado')):
            self.assertEqual(404, client.get(f'/shared-schedule/{valid_uuid}').status_code)

        with patch.object(storage, 'obtener_horario_compartido', side_effect=storage.ShareExpiredError('Expirado')):
            self.assertEqual(410, client.get(f'/shared-schedule/{valid_uuid}').status_code)

        fake_record = {
            'schedule_data': self.share_payload()['schedule_data'],
            'created_at': '2026-11-01T00:00:00Z',
            'expires_at': '2027-05-01T00:00:00Z',
        }
        with patch.object(storage, 'obtener_horario_compartido', return_value=fake_record):
            ok = client.get(f'/shared-schedule/{valid_uuid}')
            self.assertEqual(200, ok.status_code)
            self.assertEqual('success', ok.json()['status'])

    def test_share_schedule_rejects_malformed_payload(self):
        self.assertEqual(422, client.post('/share-schedule', json={'schedule_data': {'mal': True}}).status_code)


if __name__ == '__main__':
    unittest.main()
