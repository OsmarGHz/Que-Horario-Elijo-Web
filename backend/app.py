import shutil
import os
import pandas as pd
from fastapi import FastAPI, UploadFile, File, Body
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any

# Importamos la función que acabamos de preparar
from extraer_pdf import procesar_pdf
from generar_horarios import generar_combinaciones

app = FastAPI()

# Variable global para guardar el DataFrame completo (con columnas privadas)
df_materias_completo = None

# Permisos para que React hable con Python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://osmarghz.github.io"
    ], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/upload-pdf/")
async def upload_pdf(file: UploadFile = File(...)):
    global df_materias_completo
    temp_filename = f"temp_{file.filename}"
    
    try:
        # 1. Guardar el PDF temporalmente
        with open(temp_filename, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # 2. Llamar a TU función (la que usa pymupdf y pandas)
        # Esto nos devuelve el DataFrame directamente
        df_resultados = procesar_pdf(temp_filename)
        
        # 3. Verificar si es un DataFrame real
        if df_resultados is None or df_resultados.empty:
             return {"status": "error", "message": "No se encontraron materias"}

        # 4. Guardar el DataFrame completo globalmente (con columnas privadas)
        df_materias_completo = df_resultados.copy()
        
        # 5. Filtrar columnas que empiezan con _ (columnas internas)
        columnas_frontend = [col for col in df_resultados.columns if not col.startswith('_')]
        df_frontend = df_resultados[columnas_frontend]
        
        # 6. Convertir Pandas a JSON
        # orient="records" lo convierte en: [{"Materia": "X"}, {"Materia": "Y"}]
        datos_json = df_frontend.to_dict(orient="records")
        
        return {
            "status": "success",
            "data": datos_json,
            "total": len(datos_json)
        }

    except Exception as e:
        return {"status": "error", "message": str(e)}

    finally:
        # 7. Limpieza
        if os.path.exists(temp_filename):
            os.remove(temp_filename)

@app.post("/generar-horarios/")
async def generar_horarios_endpoint(payload: Dict[str, Any] = Body(...)):
    """
    Recibe las materias completas, los NRCs seleccionados y la configuración,
    y devuelve combinaciones válidas.
    
    payload: {
        "materias": [lista completa de materias con bloques],
        "nrcs": ["12345", "67890", ...],
        "config": { ... }
    }
    """
    global df_materias_completo
    
    try:
        # Intentar obtener materias del payload primero
        materias_data = payload.get("materias")
        nrcs_seleccionados = payload.get("nrcs", [])
        config = payload.get("config", {})
        
        # Si vienen materias en el payload, usarlas (mejor para producción sin estado)
        if materias_data:
            df_materias = pd.DataFrame(materias_data)
        # Fallback: usar las materias en memoria (para compatibilidad local)
        elif df_materias_completo is not None and not df_materias_completo.empty:
            df_materias = df_materias_completo
        else:
            return {"status": "error", "message": "No hay materias cargadas. Sube un PDF primero."}
        
        if not nrcs_seleccionados:
            return {"status": "error", "message": "No se seleccionaron materias"}
        
        # Generar combinaciones
        combinaciones = generar_combinaciones(df_materias, nrcs_seleccionados, config)
        
        if not combinaciones:
            return {
                "status": "warning",
                "message": "No se encontraron combinaciones válidas con las restricciones dadas",
                "data": []
            }
        
        return {
            "status": "success",
            "data": combinaciones,
            "total": len(combinaciones)
        }
    
    except Exception as e:
        return {"status": "error", "message": f"Error generando horarios: {str(e)}"}
# import os
# import pandas as pd
# from fastapi import FastAPI, UploadFile, File
# from fastapi.middleware.cors import CORSMiddleware

# # Importamos la función que acabamos de preparar
# from extraer_pdf import procesar_pdf 

# app = FastAPI()

# # Permisos para que React hable con Python
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:5173"], 
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# @app.post("/upload-pdf/")
# async def upload_pdf(file: UploadFile = File(...)):
#     temp_filename = f"temp_{file.filename}"
    
#     try:
#         # 1. Guardar el PDF temporalmente
#         with open(temp_filename, "wb") as buffer:
#             shutil.copyfileobj(file.file, buffer)

#         # 2. Llamar a TU función (la que usa pymupdf y pandas)
#         # Esto nos devuelve el DataFrame directamente
#         df_resultados = procesar_pdf(temp_filename)
        
#         # 3. Verificar si es un DataFrame real
#         if df_resultados is None or df_resultados.empty:
#              return {"status": "error", "message": "No se encontraron materias"}

#         # 4. Convertir Pandas a JSON
#         # orient="records" lo convierte en: [{"Materia": "X"}, {"Materia": "Y"}]
#         # force_ascii=False respeta los acentos (á, é, í)
#         datos_json = df_resultados.to_dict(orient="records")
        
#         return {
#             "status": "success",
#             "data": datos_json
#         }

#     except Exception as e:
#         return {"status": "error", "message": str(e)}

#     finally:
#         # 5. Limpieza
#         if os.path.exists(temp_filename):
#             os.remove(temp_filename)