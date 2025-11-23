import pymupdf
import pandas as pd
import re
import os

import pymupdf
import pandas as pd
import re
import os

def limpiar_encabezados(texto):
    """
    Quita las primeras 3 líneas (encabezado general) y el encabezado de la tabla,
    aunque esté fragmentado en varias líneas.
    """
    match = re.search(r"\d{5}", texto)
    if match:
        return texto[match.start():]
    else:
        return texto
    
def separar_lineas_por_nrc(texto_sin_encabeza):
    """Separa el texto en líneas, cada una iniciando con un NRC (5 dígitos)"""
    lineas = []
    patron = re.compile(r'(?=\d{5}\b)')
    for linea in patron.split(texto_sin_encabeza):
        linea = linea.strip()
        if linea:
            linea_limpia = re.sub(r'\s+', ' ', linea)
            lineas.append(linea_limpia)
    return lineas

def parsear_linea_horario(linea_texto):
    """
    Utiliza una expresión regular para extraer los datos de una línea de texto.
    Está optimizada para la estructura de 9 columnas del PDF.
    """
    patron = re.compile(
        r"(\d{5})\s+"                   # 1. NRC (5 dígitos exactos)
        r"([A-Z\d]+\s+[A-Z\d]+)\s+"     # 2. Clave (ej. "ICCS 261")
        r"(.+?)\s+"                     # 3. Nombre de la Materia (captura no-golosa)
        r"([A-Z\d]{3})\s+"              # 4. Sección (3 caracteres, ej. "OO1")
        r"([LMAJVSD]+)\s+"              # 5. Días de la semana
        r"(\d{4}-\d{4})\s+"             # 6. Rango de hora (ej. "1100-1159")
        r"([A-ZÑÁÉÍÓÚ\s\-.]+)\s+"      # 7. Profesor
        r"(\S+)\s*"                     # 8. Salón
        r"(.*)$"                        # 9. Aclaraciones
    )

    coincidencia = patron.search(linea_texto)
    if not coincidencia or len(coincidencia.groups()) < 9:
        return None

    grupos = coincidencia.groups()
    hora_inicio, hora_fin = grupos[5].split('-')

    datos = {
        "nrc": grupos[0].strip(),
        "clave": grupos[1].strip(),
        "materia": grupos[2].strip(),
        "seccion": grupos[3].strip(),
        "profesor": grupos[6].strip(),
        "hora_inicio": hora_inicio.strip(),
        "hora_fin": hora_fin.strip(),
        "dia": grupos[4].strip(),
        "salon": grupos[7].strip(),
        "aclaraciones": grupos[8].strip()
    }
    return datos

def procesar_pdf(pdf_path):
    """
    Extrae los cursos de un PDF y devuelve un DataFrame agrupado por NRC.
    """
    if not os.path.exists(pdf_path):
        print(f"ERROR: El archivo '{pdf_path}' no se encontro.")
        return pd.DataFrame()

    cursos_encontrados = []
    try:
        doc = pymupdf.open(pdf_path)
    except Exception as e:
        print(f"ERROR: No se pudo abrir el PDF: {e}")
        return pd.DataFrame()

    # Extraer texto de todas las páginas
    for page_num in range(len(doc)):
        page = doc.load_page(page_num)
        texto_pagina = page.get_text("text")
        text_pag_sin_encabeza = limpiar_encabezados(texto_pagina)
        lineas_utiles = separar_lineas_por_nrc(text_pag_sin_encabeza)

        for linea in lineas_utiles:
            if re.match(r"^\d{5}", linea):
                datos_curso = parsear_linea_horario(linea)
                if datos_curso:
                    cursos_encontrados.append(datos_curso)
    
    doc.close()

    if not cursos_encontrados:
        print("ADVERTENCIA: No se encontraron cursos en el PDF.")
        return pd.DataFrame()

    # Crear DataFrame temporal con todos los registros
    df_temp = pd.DataFrame(cursos_encontrados)
    
    # Agrupar por NRC y consolidar horarios
    df_agrupado = df_temp.groupby('nrc', as_index=False).agg({
        'materia': 'first',
        'seccion': 'first',
        'profesor': 'first',
        'aclaraciones': 'first',
        'hora_inicio': lambda x: list(x),  # Mantener lista separada
        'hora_fin': lambda x: list(x),     # Mantener lista separada
        'dia': lambda x: list(x),          # Mantener lista separada
        'salon': lambda x: list(x)         # Mantener lista separada
    })
    
    # Crear columna de horario con formato: "A 09:00-10:59 | 1CCO2/208"
    def crear_horario_completo(row):
        dias_temp = df_temp[df_temp['nrc'] == row['nrc']]
        
        horarios = []
        for idx, dia_row in dias_temp.iterrows():
            hora_inicio_fmt = f"{dia_row['hora_inicio'][:2]}:{dia_row['hora_inicio'][2:]}"
            hora_fin_fmt = f"{dia_row['hora_fin'][:2]}:{dia_row['hora_fin'][2:]}"
            horario_str = f"{dia_row['dia']} {hora_inicio_fmt}-{hora_fin_fmt} | {dia_row['salon']}"
            horarios.append(horario_str)
        
        return '\n'.join(horarios)  # Cada horario en línea nueva
    
    df_agrupado['horario'] = df_agrupado.apply(crear_horario_completo, axis=1)
    
    # Columnas finales SOLO para frontend (sin clave)
    df_final = df_agrupado[['nrc', 'materia', 'seccion', 'profesor', 'horario', 'aclaraciones']]
    
    # Agregar columnas originales para el backend (para generar calendarios después)
    df_final['_dias'] = df_agrupado['dia']
    df_final['_horas_inicio'] = df_agrupado['hora_inicio']
    df_final['_horas_fin'] = df_agrupado['hora_fin']
    df_final['_salones'] = df_agrupado['salon']
    
    print(f"EXITO: Se encontraron {len(df_final)} materias unicas en el PDF")
    return df_final

# def limpiar_encabezados(texto):
#     """
#     Quita las primeras 3 líneas (encabezado general) y el encabezado de la tabla,
#     aunque esté fragmentado en varias líneas.
#     """
#     match = re.search(r"\d{5}", texto)
#     if match:
#         return texto[match.start():]
#     else:
#         return texto
    
# def separar_lineas_por_nrc(texto_sin_encabeza):
#     """Separa el texto en líneas, cada una iniciando con un NRC (5 dígitos)"""
#     lineas = []
#     patron = re.compile(r'(?=\d{5}\b)')
#     for linea in patron.split(texto_sin_encabeza):
#         linea = linea.strip()
#         if linea:
#             linea_limpia = re.sub(r'\s+', ' ', linea)
#             lineas.append(linea_limpia)
#     return lineas

# def parsear_linea_horario(linea_texto):
#     """
#     Utiliza una expresión regular para extraer los datos de una línea de texto.
#     Está optimizada para la estructura de 9 columnas del PDF.
#     """
#     patron = re.compile(
#         r"(\d{5})\s+"                   # 1. NRC (5 dígitos exactos)
#         r"([A-Z\d]+\s+[A-Z\d]+)\s+"     # 2. Clave (ej. "ICCS 261")
#         r"(.+?)\s+"                     # 3. Nombre de la Materia (captura no-golosa)
#         r"([A-Z\d]{3})\s+"              # 4. Sección (3 caracteres, ej. "OO1")
#         r"([LMAJVSD]+)\s+"              # 5. Días de la semana
#         r"(\d{4}-\d{4})\s+"             # 6. Rango de hora (ej. "1100-1159")
#         r"([A-ZÑÁÉÍÓÚ\s\-.]+)\s+"      # 7. Profesor
#         r"(\S+)\s*"                     # 8. Salón
#         r"(.*)$"                        # 9. Aclaraciones
#     )

#     coincidencia = patron.search(linea_texto)
#     if not coincidencia or len(coincidencia.groups()) < 9:
#         return None

#     grupos = coincidencia.groups()
#     hora_inicio, hora_fin = grupos[5].split('-')

#     datos = {
#         "nrc": grupos[0].strip(),
#         "clave": grupos[1].strip(),
#         "materia": grupos[2].strip(),
#         "seccion": grupos[3].strip(),
#         "profesor": grupos[6].strip(),
#         "hora_inicio": hora_inicio.strip(),
#         "hora_fin": hora_fin.strip(),
#         "dia": grupos[4].strip(),
#         "salon": grupos[7].strip(),
#         "aclaraciones": grupos[8].strip()
#     }
#     return datos

# def procesar_pdf(pdf_path):
#     """
#     Extrae los cursos de un PDF y devuelve un DataFrame agrupado por NRC.
#     """
#     if not os.path.exists(pdf_path):
#         print(f"ERROR: El archivo '{pdf_path}' no se encontro.")
#         return pd.DataFrame()

#     cursos_encontrados = []
#     try:
#         doc = pymupdf.open(pdf_path)
#     except Exception as e:
#         print(f"ERROR: No se pudo abrir el PDF: {e}")
#         return pd.DataFrame()

#     # Extraer texto de todas las páginas
#     for page_num in range(len(doc)):
#         page = doc.load_page(page_num)
#         texto_pagina = page.get_text("text")
#         text_pag_sin_encabeza = limpiar_encabezados(texto_pagina)
#         lineas_utiles = separar_lineas_por_nrc(text_pag_sin_encabeza)

#         for linea in lineas_utiles:
#             if re.match(r"^\d{5}", linea):
#                 datos_curso = parsear_linea_horario(linea)
#                 if datos_curso:
#                     cursos_encontrados.append(datos_curso)
    
#     doc.close()

#     if not cursos_encontrados:
#         print("ADVERTENCIA: No se encontraron cursos en el PDF.")
#         return pd.DataFrame()

#     # Crear DataFrame temporal con todos los registros
#     df_temp = pd.DataFrame(cursos_encontrados)
    
#     # Agrupar por NRC y consolidar horarios
#     df_agrupado = df_temp.groupby('nrc', as_index=False).agg({
#         'clave': 'first',
#         'materia': 'first',
#         'seccion': 'first',
#         'profesor': 'first',
#         'salon': lambda x: ', '.join(sorted(set(x))),  # Salones únicos separados por coma
#         'aclaraciones': 'first',
#         'dia': lambda x: ''.join(sorted(set(''.join(x)))),  # Días únicos: LMJV
#         'hora_inicio': lambda x: list(x),  # Lista de horas de inicio
#         'hora_fin': lambda x: list(x)      # Lista de horas de fin
#     })
    
#     # Crear columna de horario consolidado: "L-M 10:00-12:00, J 14:00-16:00"
#     def crear_horario_completo(row):
#         horas_inicio = row['hora_inicio']
#         horas_fin = row['hora_fin']
#         dias_temp = df_temp[df_temp['nrc'] == row['nrc']]
        
#         horarios = []
#         for idx, dia_row in dias_temp.iterrows():
#             horario_str = f"{dia_row['dia']} {dia_row['hora_inicio'][:2]}:{dia_row['hora_inicio'][2:]}-{dia_row['hora_fin'][:2]}:{dia_row['hora_fin'][2:]}"
#             horarios.append(horario_str)
        
#         return ' | '.join(horarios)
    
#     df_agrupado['horario'] = df_agrupado.apply(crear_horario_completo, axis=1)
    
#     # Eliminar columnas temporales y reordenar
#     df_final = df_agrupado[['nrc', 'clave', 'materia', 'seccion', 'profesor', 'horario', 'salon', 'aclaraciones']]
    
#     print(f"EXITO: Se encontraron {len(df_final)} materias unicas en el PDF")
#     return df_final

################################################

# def limpiar_encabezados(texto):
#     """
#     Quita las primeras 3 líneas (encabezado general) y el encabezado de la tabla,
#     aunque esté fragmentado en varias líneas.
#     """
#     match = re.search(r"\d{5}", texto)
#     if match:
#         return texto[match.start():]
#     else:
#         return texto
    
# def separar_lineas_por_nrc(texto_sin_encabeza):
#     """Separa el texto en líneas, cada una iniciando con un NRC (5 dígitos)"""
#     lineas = []
#     patron = re.compile(r'(?=\d{5}\b)')
#     for linea in patron.split(texto_sin_encabeza):
#         linea = linea.strip()
#         if linea:
#             linea_limpia = re.sub(r'\s+', ' ', linea)
#             lineas.append(linea_limpia)
#     return lineas

# def parsear_linea_horario(linea_texto):
#     """
#     Utiliza una expresión regular para extraer los datos de una línea de texto.
#     Está optimizada para la estructura de 9 columnas del PDF.
#     """
#     patron = re.compile(
#         r"(\d{5})\s+"                   # 1. NRC (5 dígitos exactos)
#         r"([A-Z\d]+\s+[A-Z\d]+)\s+"     # 2. Clave (ej. "ICCS 261")
#         r"(.+?)\s+"                     # 3. Nombre de la Materia (captura no-golosa)
#         r"([A-Z\d]{3})\s+"              # 4. Sección (3 caracteres, ej. "OO1")
#         r"([LMAJVSD]+)\s+"              # 5. Días de la semana
#         r"(\d{4}-\d{4})\s+"             # 6. Rango de hora (ej. "1100-1159")
#         r"([A-ZÑÁÉÍÓÚ\s\-.]+)\s+"      # 7. Profesor
#         r"(\S+)\s*"                     # 8. Salón
#         r"(.*)$"                        # 9. Aclaraciones
#     )

#     coincidencia = patron.search(linea_texto)
#     if not coincidencia or len(coincidencia.groups()) < 9:
#         return None

#     grupos = coincidencia.groups()
#     hora_inicio, hora_fin = grupos[5].split('-')

#     datos = {
#         "nrc": grupos[0].strip(),
#         "clave": grupos[1].strip(),
#         "materia": grupos[2].strip(),
#         "seccion": grupos[3].strip(),
#         "profesor": grupos[6].strip(),
#         "hora_inicio": hora_inicio.strip(),
#         "hora_fin": hora_fin.strip(),
#         "dia": grupos[4].strip(),
#         "salon": grupos[7].strip(),
#         "aclaraciones": grupos[8].strip()
#     }
#     return datos

# def procesar_pdf(pdf_path):
#     """
#     Extrae los cursos de un PDF y devuelve un DataFrame.
#     NO pide input al usuario (versión para backend web).
#     """
#     if not os.path.exists(pdf_path):
#         print(f"Error: El archivo '{pdf_path}' no se encontró.")
#         return pd.DataFrame()  # DataFrame vacío

#     cursos_encontrados = []
#     try:
#         doc = pymupdf.open(pdf_path)
#     except Exception as e:
#         print(f"Error al abrir el PDF: {e}")
#         return pd.DataFrame()

#     # Extraer texto de todas las páginas
#     for page_num in range(len(doc)):
#         page = doc.load_page(page_num)
#         texto_pagina = page.get_text("text")  # Método correcto para PyMuPDF moderno
#         text_pag_sin_encabeza = limpiar_encabezados(texto_pagina)
#         lineas_utiles = separar_lineas_por_nrc(text_pag_sin_encabeza)

#         for linea in lineas_utiles:
#             if re.match(r"^\d{5}", linea):
#                 datos_curso = parsear_linea_horario(linea)
#                 if datos_curso:
#                     # Evitar duplicados
#                     if datos_curso not in cursos_encontrados:
#                         cursos_encontrados.append(datos_curso)
    
#     doc.close()

#     if not cursos_encontrados:
#         print("No se encontraron cursos en el PDF.")
#         return pd.DataFrame()

#     # Crear DataFrame con las columnas en orden para React
#     df = pd.DataFrame(cursos_encontrados)
    
#     # Reordenar columnas para que coincida con lo que espera React
#     columnas_orden = ['nrc', 'clave', 'materia', 'seccion', 'profesor', 
#                       'hora_inicio', 'hora_fin', 'dia', 'salon', 'aclaraciones']
#     df = df[columnas_orden]
    
#     print(f"Se encontraron {len(df)} clases en el PDF")
#     return df