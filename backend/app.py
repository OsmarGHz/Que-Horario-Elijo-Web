"""API HTTP de ¿Qué Horario Elijo?: extracción de PDF, generación y persistencia opcional."""
import json
import math
import os
from pathlib import Path
import tempfile

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import pandas as pd
from pydantic import ValidationError
import pymupdf

if __package__:
    from .extraer_pdf import procesar_pdf
    from .generar_horarios import generar_combinaciones
    from .schemas import Materia, SolicitudCompartir, SolicitudHorarios
    from . import storage
else:
    from extraer_pdf import procesar_pdf
    from generar_horarios import generar_combinaciones
    from schemas import Materia, SolicitudCompartir, SolicitudHorarios
    import storage

MAX_PDF_BYTES = 4 * 1024 * 1024
MAX_PAGES = 40
MAX_CATALOGO = 500
MAX_CANDIDATES = 100_000
MAX_RESULTADOS = 5_000

EXAMPLE_PATH = Path(__file__).resolve().parent / 'examples' / 'materias.json'

DEFAULT_CORS_ORIGINS = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'https://osmarghz.github.io',
]


def _cargar_origenes_cors():
    raw = os.getenv('CORS_ORIGINS', '').strip()
    if not raw:
        return DEFAULT_CORS_ORIGINS
    return [origen.strip() for origen in raw.split(',') if origen.strip()]


app = FastAPI(title='¿Qué Horario Elijo? API', version='1.3.1')

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cargar_origenes_cors(),
    allow_credentials=False,
    allow_methods=['GET', 'POST', 'OPTIONS'],
    allow_headers=['Content-Type'],
)


def _respuesta_error(status_code, mensaje):
    """Formato uniforme de error compatible con el frontend (`message`) y FastAPI (`detail`)."""
    return JSONResponse(
        status_code=status_code,
        content={'status': 'error', 'message': mensaje, 'detail': mensaje},
    )


@app.exception_handler(HTTPException)
def http_exception_handler(_request, exc):
    mensaje = exc.detail if isinstance(exc.detail, str) else 'Ocurrió un error al procesar la solicitud.'
    return _respuesta_error(exc.status_code, mensaje)


@app.exception_handler(RequestValidationError)
def validation_exception_handler(_request, exc):
    # Devuelve un mensaje corto en lugar de reflejar toda la solicitud de entrada.
    error = exc.errors()[0]
    mensaje = str(error.get('msg', 'Solicitud inválida.')).removeprefix('Value error, ')
    campo = '.'.join(str(p) for p in error.get('loc', ()) if p != 'body')
    detalle = f'{mensaje} (campo: {campo})' if campo and error.get('type') != 'value_error' else mensaje
    return _respuesta_error(422, detalle)


@app.get('/health')
def health():
    return {
        'status': 'ok',
        'version': app.version,
        'storage': 'supabase' if storage.esta_configurado() else 'disabled',
    }


@app.get('/example')
def example():
    """Devuelve el catálogo ficticio de ejemplo para probar la app sin un PDF real."""
    if not EXAMPLE_PATH.exists():
        raise HTTPException(404, 'No se encontró el catálogo de ejemplo.')
    return {'status': 'success', 'data': json.loads(EXAMPLE_PATH.read_text(encoding='utf-8'))}


@app.post('/upload-pdf/')
def upload_pdf(file: UploadFile = File(...)):
    data = file.file.read(MAX_PDF_BYTES + 1)
    if len(data) > MAX_PDF_BYTES:
        raise HTTPException(413, 'El PDF debe pesar como máximo 4 MB.')
    if not data.startswith(b'%PDF-'):
        raise HTTPException(422, 'El archivo no es un PDF válido.')

    try:
        with pymupdf.open(stream=data, filetype='pdf') as pdf:
            if pdf.needs_pass or len(pdf) > MAX_PAGES:
                raise ValueError('Usa un PDF sin contraseña y de hasta 40 páginas.')

        # Directorio temporal con nombre aleatorio; se ignora el nombre enviado por el cliente.
        with tempfile.TemporaryDirectory(prefix='qhe-') as folder:
            pdf_path = Path(folder) / 'schedule.pdf'
            pdf_path.write_bytes(data)
            frame = procesar_pdf(str(pdf_path))

        if frame.empty:
            raise ValueError('No se encontraron materias. Usa el PDF de ejemplo o un formato compatible de FCC BUAP.')
        if len(frame) > MAX_CATALOGO:
            raise ValueError(f'El catálogo admite hasta {MAX_CATALOGO} secciones.')

        rows = []
        omitidas = frame.attrs.get('filas_omitidas', 0)
        for row in frame.to_dict(orient='records'):
            try:
                rows.append(Materia.model_validate(row).model_dump())
            except ValidationError:
                omitidas += 1

        if not rows:
            raise ValueError('Ninguna fila del PDF tiene un formato válido.')
    except (ValueError, RuntimeError) as exc:
        raise HTTPException(422, 'No se pudo leer el catálogo de horarios. ' + str(exc)) from None

    return {'status': 'success', 'data': rows, 'total': len(rows), 'omitidas': omitidas}


@app.post('/generar-horarios/')
def generar_horarios(payload: SolicitudHorarios):
    n = len(payload.nrcs)
    config = payload.config.model_dump()
    candidates = sum(
        math.comb(n, k)
        for k in range(config['minMaterias'], min(n, config['maxMaterias']) + 1)
    )
    if candidates > MAX_CANDIDATES:
        raise HTTPException(
            422,
            'La selección genera demasiadas combinaciones. Reduce las secciones o el rango de materias.',
        )

    try:
        frame = pd.DataFrame([m.model_dump() for m in payload.materias])
        combinaciones = generar_combinaciones(frame, payload.nrcs, config, max_resultados=MAX_RESULTADOS)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from None

    if not combinaciones:
        return {
            'status': 'warning',
            'message': 'No se encontraron combinaciones válidas con las restricciones dadas.',
            'data': [],
            'total': 0,
        }

    return {'status': 'success', 'data': combinaciones, 'total': len(combinaciones)}


@app.get('/stats/exports')
def get_export_stats():
    return {
        'status': 'success',
        'total_exports': storage.obtener_contador(),
        'enabled': storage.esta_configurado(),
    }


@app.post('/stats/increment-export')
def increment_export():
    if not storage.esta_configurado():
        return {'status': 'success', 'total_exports': 0, 'enabled': False}

    nuevo_contador = storage.incrementar_contador()
    if nuevo_contador is None:
        raise HTTPException(503, 'No se pudo actualizar el contador de exportaciones.')
    return {'status': 'success', 'total_exports': nuevo_contador, 'enabled': True}


@app.post('/share-schedule')
def share_schedule(payload: SolicitudCompartir):
    try:
        share_id = storage.guardar_horario_compartido(payload.schedule_data.model_dump(exclude_none=True))
    except storage.StorageUnavailableError as exc:
        raise HTTPException(503, str(exc)) from None
    except storage.StorageError as exc:
        raise HTTPException(502, str(exc)) from None

    return {'status': 'success', 'share_id': share_id}


@app.get('/shared-schedule/{share_id}')
def get_shared_schedule(share_id: str):
    try:
        registro = storage.obtener_horario_compartido(share_id)
    except storage.InvalidShareIdError as exc:
        raise HTTPException(400, str(exc)) from None
    except storage.ShareNotFoundError as exc:
        raise HTTPException(404, str(exc)) from None
    except storage.ShareExpiredError as exc:
        raise HTTPException(410, str(exc)) from None
    except storage.StorageUnavailableError as exc:
        raise HTTPException(503, str(exc)) from None
    except storage.StorageError as exc:
        raise HTTPException(502, str(exc)) from None

    return {'status': 'success', **registro}
