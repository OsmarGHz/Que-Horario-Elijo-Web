"""Extracción y limpieza de horarios desde PDFs de programación académica (FCC BUAP)."""
import logging
import os
import re

import pandas as pd

logger = logging.getLogger(__name__)

PATRON_NRC = re.compile(r'(?=\d{5}\b)')
PATRON_LINEA = re.compile(
    r'(\d{5})\s+'                   # 1. NRC (5 dígitos exactos)
    r'([A-Z\d]+\s+[A-Z\d]+)\s+'     # 2. Clave (ej. "ICCS 261")
    r'(.+?)\s+'                     # 3. Nombre de la materia (no goloso)
    r'([A-Z\d]{3})\s+'              # 4. Sección (3 caracteres, ej. "OO1")
    r'([LMAJVSD]+)\s+'              # 5. Días de la semana
    r'(\d{4}-\d{4})\s+'             # 6. Rango de hora (ej. "1100-1159")
    r'([A-ZÑÁÉÍÓÚÜ\s\-.]+)\s+'      # 7. Profesor
    r'(\S+)\s*'                     # 8. Salón
    r'(.*)$'                        # 9. Aclaraciones
)


def limpiar_encabezados(texto):
    """Recorta el encabezado de la página hasta el primer NRC de 5 dígitos."""
    match = re.search(r'\d{5}', texto)
    return texto[match.start():] if match else texto


def separar_lineas_por_nrc(texto_sin_encabezado):
    """Separa el texto en líneas donde cada registro inicia con un NRC de 5 dígitos."""
    lineas = []
    for linea in PATRON_NRC.split(texto_sin_encabezado):
        linea = linea.strip()
        if linea:
            lineas.append(re.sub(r'\s+', ' ', linea))
    return lineas


def hora_valida(hhmm):
    """Comprueba que una hora del PDF en formato HHMM exista (00:00 a 23:59)."""
    return len(hhmm) == 4 and hhmm.isdigit() and int(hhmm[:2]) < 24 and int(hhmm[2:]) < 60


def parsear_linea_horario(linea_texto):
    """Extrae las 9 columnas de una fila del PDF de horarios. Devuelve None si no coincide."""
    coincidencia = PATRON_LINEA.search(linea_texto)
    if not coincidencia or len(coincidencia.groups()) < 9:
        return None

    grupos = coincidencia.groups()
    hora_inicio, hora_fin = grupos[5].split('-')
    if not (hora_valida(hora_inicio) and hora_valida(hora_fin) and hora_inicio < hora_fin):
        return None

    return {
        'nrc': grupos[0].strip(),
        'clave': grupos[1].strip(),
        'materia': grupos[2].strip(),
        'seccion': grupos[3].strip(),
        'profesor': grupos[6].strip(),
        'hora_inicio': hora_inicio.strip(),
        'hora_fin': hora_fin.strip(),
        'dia': grupos[4].strip(),
        'salon': grupos[7].strip(),
        'aclaraciones': grupos[8].strip(),
    }


def _formatear_horario_nrc(filas_nrc):
    """Une los bloques de un mismo NRC en el formato 'D HH:MM-HH:MM | SALON'."""
    horarios = []
    for _, fila in filas_nrc.iterrows():
        inicio = f"{fila['hora_inicio'][:2]}:{fila['hora_inicio'][2:]}"
        fin = f"{fila['hora_fin'][:2]}:{fila['hora_fin'][2:]}"
        horarios.append(f"{fila['dia']} {inicio}-{fin} | {fila['salon']}")
    return '\n'.join(horarios)


def procesar_pdf(pdf_path):
    """Extrae los cursos de un PDF y devuelve un DataFrame agrupado por NRC."""
    import pymupdf

    if not os.path.exists(pdf_path):
        logger.warning("El archivo '%s' no existe.", pdf_path)
        return pd.DataFrame()

    cursos_encontrados = []
    filas_omitidas = 0

    try:
        with pymupdf.open(pdf_path) as doc:
            for page_num in range(len(doc)):
                texto_pagina = doc.load_page(page_num).get_text('text')
                texto_limpio = limpiar_encabezados(texto_pagina)
                for linea in separar_lineas_por_nrc(texto_limpio):
                    if re.match(r'^\d{5}', linea):
                        datos_curso = parsear_linea_horario(linea)
                        if datos_curso:
                            cursos_encontrados.append(datos_curso)
                        else:
                            filas_omitidas += 1
    except Exception as exc:
        logger.warning('No se pudo abrir el PDF: %s', exc)
        return pd.DataFrame()

    if not cursos_encontrados:
        logger.info('No se encontraron cursos en el PDF.')
        return pd.DataFrame()

    df_temp = pd.DataFrame(cursos_encontrados)
    df_agrupado = df_temp.groupby('nrc', as_index=False).agg({
        'materia': 'first',
        'seccion': 'first',
        'profesor': 'first',
        'aclaraciones': 'first',
        'hora_inicio': list,
        'hora_fin': list,
        'dia': list,
        'salon': list,
    })

    df_agrupado['horario'] = df_agrupado['nrc'].apply(
        lambda nrc: _formatear_horario_nrc(df_temp[df_temp['nrc'] == nrc])
    )

    df_final = df_agrupado[['nrc', 'materia', 'seccion', 'profesor', 'horario', 'aclaraciones']].copy()
    df_final['_dias'] = df_agrupado['dia']
    df_final['_horas_inicio'] = df_agrupado['hora_inicio']
    df_final['_horas_fin'] = df_agrupado['hora_fin']
    df_final['_salones'] = df_agrupado['salon']
    df_final.attrs['filas_omitidas'] = filas_omitidas

    logger.info('Se extrajeron %d materias únicas (%d filas omitidas).', len(df_final), filas_omitidas)
    return df_final
