"""Regenera los archivos ficticios de ejemplo (dependencia de desarrollo: reportlab)."""
import json
from pathlib import Path

from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parents[1]

SUBJECTS = [
    ('10001', 'ALGORITMOS', 'LJ', '09:00', '10:00', 'ANA LOPEZ', 'A101'),
    ('10002', 'ALGORITMOS', 'AV', '11:00', '12:00', 'ANA LOPEZ', 'A101'),
    ('10003', 'ESTRUCTURAS', 'LJ', '09:00', '10:00', 'LUIS PEREZ', 'B202'),
    ('10004', 'ESTRUCTURAS', 'LJ', '10:00', '11:00', 'LUIS PEREZ', 'B202'),
    ('10005', 'SISTEMAS', 'AV', '09:00', '10:00', 'ELENA RUIZ', 'C303'),
    ('10006', 'REDES', 'M', '10:00', '11:30', 'MARIO DIAZ', 'D404'),
    ('10007', 'REDES', 'M', '13:00', '14:30', 'MARIO DIAZ', 'D404'),
    ('10008', 'BASES DE DATOS', 'L', '11:00', '12:00', 'SARA VEGA', 'E505'),
]

rows = []
pdf_dir = ROOT / 'public' / 'examples'
json_dir = ROOT / 'backend' / 'examples'
pdf_dir.mkdir(parents=True, exist_ok=True)
json_dir.mkdir(parents=True, exist_ok=True)

pdf = canvas.Canvas(str(pdf_dir / 'horarios-ejemplo.pdf'), pagesize=landscape(A4))
pdf.setTitle('Horarios de ejemplo ficticios - Que Horario Elijo')
pdf.setFont('Helvetica-Bold', 15)
pdf.drawString(35, 550, 'Que Horario Elijo - Catalogo de ejemplo')
pdf.setFont('Helvetica', 10)
pdf.drawString(35, 525, 'Datos ficticios para demostracion. No es una oferta academica oficial.')
pdf.drawString(35, 502, 'NRC / clave / materia / seccion / dias / horas / profesor / salon / notas')

for i, (nrc, name, days, start, end, teacher, room) in enumerate(SUBJECTS):
    pdf.drawString(
        35,
        470 - i * 30,
        f'{nrc} ICCS {101 + i} {name} 001 {days} {start.replace(":", "")}-{end.replace(":", "")} {teacher} {room} -',
    )
    rows.append({
        'nrc': nrc,
        'materia': name,
        'profesor': teacher,
        'seccion': '001',
        'horario': f'{days} {start}-{end} | {room}',
        'aclaraciones': '-',
    })

pdf.save()
(json_dir / 'materias.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Archivos de ejemplo generados.')
