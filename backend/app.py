import shutil
import os
import pandas as pd
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

# Importamos la función que acabamos de preparar
from extract_pdf import procesar_pdf 

app = FastAPI()

# Permisos para que React hable con Python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/upload-pdf/")
async def upload_pdf(file: UploadFile = File(...)):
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

        # 4. Convertir Pandas a JSON
        # orient="records" lo convierte en: [{"Materia": "X"}, {"Materia": "Y"}]
        # force_ascii=False respeta los acentos (á, é, í)
        datos_json = df_resultados.to_dict(orient="records")
        
        return {
            "status": "success",
            "data": datos_json
        }

    except Exception as e:
        return {"status": "error", "message": str(e)}

    finally:
        # 5. Limpieza
        if os.path.exists(temp_filename):
            os.remove(temp_filename)