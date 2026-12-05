"""Extracción y limpieza de horarios desde PDFs de programación académica (FCC BUAP)."""
import logging
import os
import re
import unicodedata

import pandas as pd

logger = logging.getLogger(__name__)

PATRON_NRC = re.compile(r'(?=\d{5}\b)')
PATRON_PREFIJO = re.compile(
    r'(\d{5})\s+'                   # 1. NRC (5 dígitos exactos)
    r'([A-Z\d]+\s+[A-Z\d]+)\s+'     # 2. Clave (ej. "ICCS 261")
    r'(.+?)\s+'                     # 3. Nombre de la materia (no goloso)
    r'([A-Z\d]{3})\s+'              # 4. Sección (3 caracteres, ej. "OO1")
    r'([LMAJVSD]+)\s+'              # 5. Días de la semana
    r'(\d{4}-\d{4})\s+'             # 6. Rango de hora (ej. "1100-1159")
    r'(.+)$'                        # 7. Resto (profesor [+ salón [+ aclaraciones]])
)
PATRON_RESTO_CON_SALON = re.compile(
    r'^([A-ZÑÁÉÍÓÚÜ\s\-.]+)\s+'     # Profesor
    r'(\S+)'                        # Salón
    r'(?:\s+(.*))?$'                # Aclaraciones (opcional)
)
PATRON_PROFESOR = re.compile(r'^[A-ZÑÁÉÍÓÚÜ\s\-.]+$')
PATRON_HORA = re.compile(r'^(\d{2}):?(\d{2})\s*-\s*(\d{2}):?(\d{2})$')
DIAS_VALIDOS = set('LMAJVSD')

TOKENS_SALON_CONOCIDOS = {
    'VIRTUAL',
    'PRESENCIAL',
    'HIBRIDO',
    'REMOTO',
    'ENLINEA',
    'AUDITORIO',
    'LABORATORIO',
    'LAB',
    'S/A',
    'N/A',
    '-',
}

COLUMNAS_CONOCIDAS = {
    'nrc': 'nrc',
    'clave': 'clave',
    'materia': 'materia',
    'asignatura': 'materia',
    'secc': 'seccion',
    'seccion': 'seccion',
    'dia': 'dia',
    'dias': 'dia',
    'hora': 'hora',
    'horas': 'hora',
    'horario': 'hora',
    'profesor': 'profesor',
    'docente': 'profesor',
    'maestro': 'profesor',
    'salon': 'salon',
    'aula': 'salon',
    'aclaraciones': 'aclaraciones',
    'notas': 'aclaraciones',
    'observaciones': 'aclaraciones',
}
COLUMNAS_MINIMAS = {'nrc', 'materia', 'dia', 'hora', 'profesor'}


def _normalizar_texto_clave(valor):
    """Normaliza encabezados eliminando acentos, signos y mayúsculas."""
    texto = ' '.join(str(valor or '').split())
    sin_acentos = ''.join(
        ch for ch in unicodedata.normalize('NFKD', texto) if not unicodedata.combining(ch)
    )
    return re.sub(r'[^a-z0-9]+', ' ', sin_acentos.lower()).strip()


def _limpiar_celda(valor):
    return ' '.join(str(valor or '').split())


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


def _parsear_rango_hora(texto_hora):
    """Valida y normaliza un rango de horas ('0700-0759' o '07:00-07:59') a ('0700', '0759')."""
    match = PATRON_HORA.match(texto_hora.strip())
    if not match:
        return None
    hora_inicio = f'{match.group(1)}{match.group(2)}'
    hora_fin = f'{match.group(3)}{match.group(4)}'
    if not (hora_valida(hora_inicio) and hora_valida(hora_fin) and hora_inicio < hora_fin):
        return None
    return hora_inicio, hora_fin


def _parece_salon(token):
    """Determina si un token parece código de salón/modalidad y no parte de un nombre."""
    limpio = token.strip().upper()
    if not limpio:
        return False
    if limpio in TOKENS_SALON_CONOCIDOS:
        return True
    if any(ch.isdigit() or ch in '/_' for ch in limpio):
        return True
    return len(limpio) == 1 and limpio.isalpha()


def _separar_profesor_salon(resto, con_salon=None):
    """Separa profesor, salón opcional y aclaraciones según el formato del PDF."""
    resto = resto.strip()
    if not resto:
        return None

    if con_salon is False:
        return (resto, '', '') if PATRON_PROFESOR.match(resto) else None

    coincidencia = PATRON_RESTO_CON_SALON.match(resto)
    if con_salon is True:
        if not coincidencia:
            return None
        return (
            coincidencia.group(1).strip(),
            coincidencia.group(2).strip(),
            (coincidencia.group(3) or '').strip(),
        )

    # Detección automática cuando no hay encabezado explícito.
    if coincidencia:
        profesor = coincidencia.group(1).strip()
        salon = coincidencia.group(2).strip()
        aclaraciones = (coincidencia.group(3) or '').strip()
        if aclaraciones or _parece_salon(salon):
            return profesor, salon, aclaraciones

    if PATRON_PROFESOR.match(resto):
        return resto, '', ''
    return None


def detectar_tiene_salon_en_texto(texto_pagina):
    """
    Inspecciona el encabezado previo al primer NRC para saber si el formato incluye columna Salón.

    Devuelve True si menciona Salón/Aula, False si tiene encabezados de tabla sin Salón,
    o None si no se encontró un encabezado reconocible.
    """
    match = re.search(r'\d{5}', texto_pagina)
    encabezado = texto_pagina[:match.start()] if match else texto_pagina
    tokens = set(_normalizar_texto_clave(encabezado).split())
    if {'nrc', 'materia', 'profesor'} <= tokens:
        return bool(tokens & {'salon', 'aula'})
    return None


def parsear_linea_horario(linea_texto, con_salon=None):
    """
    Extrae las columnas de una fila del PDF de horarios (7 u 8/9 columnas).

    Soporta tanto el formato antiguo con Salón/Aclaraciones como el nuevo sin Salón.
    Devuelve None si no coincide.
    """
    coincidencia = PATRON_PREFIJO.search(linea_texto)
    if not coincidencia:
        return None

    nrc, clave, materia, seccion, dia, rango_hora, resto = coincidencia.groups()
    dia_limpio = dia.strip()
    if not dia_limpio or not set(dia_limpio) <= DIAS_VALIDOS or len(set(dia_limpio)) != len(dia_limpio):
        return None

    horas = _parsear_rango_hora(rango_hora)
    if not horas:
        return None
    hora_inicio, hora_fin = horas

    separado = _separar_profesor_salon(resto, con_salon=con_salon)
    if not separado:
        return None
    profesor, salon, aclaraciones = separado

    return {
        'nrc': nrc.strip(),
        'clave': clave.strip(),
        'materia': materia.strip(),
        'seccion': seccion.strip(),
        'profesor': profesor,
        'hora_inicio': hora_inicio,
        'hora_fin': hora_fin,
        'dia': dia_limpio,
        'salon': salon,
        'aclaraciones': aclaraciones,
    }


def _detectar_mapa_columnas(fila):
    """Mapea los nombres de columna de una fila de encabezados de tabla a sus índices."""
    mapa = {}
    for idx, celda in enumerate(fila):
        clave = _normalizar_texto_clave(celda)
        campo = COLUMNAS_CONOCIDAS.get(clave)
        if campo and campo not in mapa:
            mapa[campo] = idx
    return mapa if COLUMNAS_MINIMAS <= set(mapa) else None


def _parsear_fila_tabla(fila, mapa_columnas):
    """
    Convierte una fila de tabla extraída por PyMuPDF en un registro de curso.

    Devuelve:
      - dict con los datos si es una fila válida
      - 'ignorar' si no corresponde a un registro con NRC (ej. banner o encabezado)
      - None si tiene NRC de 5 dígitos pero algún campo obligatorio es inválido
    """
    def obtener(campo):
        idx = mapa_columnas.get(campo)
        if idx is None or idx >= len(fila):
            return ''
        return _limpiar_celda(fila[idx])

    nrc = obtener('nrc')
    if not re.match(r'^\d{5}$', nrc):
        return 'ignorar'

    materia = obtener('materia')
    profesor = obtener('profesor')
    dia = re.sub(r'\s+', '', obtener('dia')).upper()
    horas = _parsear_rango_hora(obtener('hora'))

    if (
        not materia
        or not profesor
        or not dia
        or not set(dia) <= DIAS_VALIDOS
        or len(set(dia)) != len(dia)
        or not horas
    ):
        return None

    hora_inicio, hora_fin = horas
    return {
        'nrc': nrc,
        'clave': obtener('clave'),
        'materia': materia,
        'seccion': obtener('seccion'),
        'profesor': profesor,
        'hora_inicio': hora_inicio,
        'hora_fin': hora_fin,
        'dia': dia,
        'salon': obtener('salon'),
        'aclaraciones': obtener('aclaraciones'),
    }


def _extraer_pagina_por_tablas(page, mapa_heredado=None):
    """Intenta extraer los cursos de una página usando detección de tablas de PyMuPDF."""
    cursos = []
    omitidas = 0
    mapa_actual = mapa_heredado
    encontro_tabla = False

    tablas = page.find_tables()
    for tabla in tablas.tables:
        filas = tabla.extract()
        if not filas:
            continue

        mapa_tabla = None
        inicio_datos = 0
        for idx, fila in enumerate(filas):
            candidato = _detectar_mapa_columnas(fila)
            if candidato:
                mapa_tabla = candidato
                inicio_datos = idx + 1
                break

        if mapa_tabla is None and mapa_actual is not None:
            max_idx = max(mapa_actual.values())
            tiene_nrc = any(
                len(f) > max_idx and re.match(r'^\d{5}$', _limpiar_celda(f[mapa_actual['nrc']]))
                for f in filas
            )
            if tiene_nrc:
                mapa_tabla = mapa_actual
                inicio_datos = 0

        if mapa_tabla is None:
            continue

        encontro_tabla = True
        mapa_actual = mapa_tabla
        for fila in filas[inicio_datos:]:
            nuevo_mapa = _detectar_mapa_columnas(fila)
            if nuevo_mapa:
                mapa_tabla = nuevo_mapa
                mapa_actual = nuevo_mapa
                continue

            resultado = _parsear_fila_tabla(fila, mapa_tabla)
            if resultado == 'ignorar':
                continue
            if resultado is None:
                omitidas += 1
            else:
                cursos.append(resultado)

    return cursos, omitidas, mapa_actual, encontro_tabla


def _formatear_horario_nrc(filas_nrc):
    """Une los bloques de un mismo NRC en 'D HH:MM-HH:MM | SALON' o 'D HH:MM-HH:MM'."""
    horarios = []
    for _, fila in filas_nrc.iterrows():
        inicio = f"{fila['hora_inicio'][:2]}:{fila['hora_inicio'][2:]}"
        fin = f"{fila['hora_fin'][:2]}:{fila['hora_fin'][2:]}"
        salon = str(fila.get('salon', '') or '').strip()
        bloque = f"{fila['dia']} {inicio}-{fin}"
        if salon:
            bloque = f"{bloque} | {salon}"
        horarios.append(bloque)
    return '\n'.join(horarios)


def procesar_pdf(pdf_path):
    """Extrae los cursos de un PDF y devuelve un DataFrame agrupado por NRC."""
    import pymupdf

    if not os.path.exists(pdf_path):
        logger.warning("El archivo '%s' no existe.", pdf_path)
        return pd.DataFrame()

    cursos_encontrados = []
    filas_omitidas = 0
    mapa_columnas = None
    con_salon_texto = None

    try:
        with pymupdf.open(pdf_path) as doc:
            for page_num in range(len(doc)):
                page = doc.load_page(page_num)
                cursos_tab, omitidas_tab, mapa_columnas, encontro_tabla = _extraer_pagina_por_tablas(
                    page,
                    mapa_heredado=mapa_columnas,
                )
                if encontro_tabla:
                    cursos_encontrados.extend(cursos_tab)
                    filas_omitidas += omitidas_tab
                    continue

                texto_pagina = page.get_text('text')
                detectado = detectar_tiene_salon_en_texto(texto_pagina)
                if detectado is not None:
                    con_salon_texto = detectado

                texto_limpio = limpiar_encabezados(texto_pagina)
                for linea in separar_lineas_por_nrc(texto_limpio):
                    if re.match(r'^\d{5}', linea):
                        datos_curso = parsear_linea_horario(linea, con_salon=con_salon_texto)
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
