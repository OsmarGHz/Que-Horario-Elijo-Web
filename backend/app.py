import shutil
import os
import json
import pandas as pd
from fastapi import FastAPI, UploadFile, File, Body
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any
from dotenv import load_dotenv
from supabase import create_client, Client
from datetime import datetime, timezone

# Cargar variables de entorno
load_dotenv()

# Importamos la función que acabamos de preparar
from extraer_pdf import procesar_pdf
from generar_horarios import generar_combinaciones

app = FastAPI()

# Variable global para guardar el DataFrame completo (con columnas privadas)
df_materias_completo = None

# Inicializar cliente de Supabase
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY")

if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
    raise ValueError("-----Error: SUPABASE_URL y SUPABASE_SERVICE_KEY deben estar configuradas en .env-----")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)

# Función para obtener el contador actual de Supabase
def obtener_contador():
    try:
        response = supabase.table('export_stats').select('export_counter').eq('id', 1).execute()
        if response.data and len(response.data) > 0:
            return response.data[0]['export_counter']
        return 0
    except Exception as e:
        print(f"Error obteniendo contador: {e}")
        return 0

# Función para incrementar el contador en Supabase
def incrementar_contador():
    try:
        # Obtener valor actual
        contador_actual = obtener_contador()
        nuevo_contador = contador_actual + 1
        
        # Actualizar en la base de datos
        supabase.table('export_stats').update({
            'export_counter': nuevo_contador
        }).eq('id', 1).execute()
        
        return nuevo_contador
    except Exception as e:
        print(f"Error incrementando contador: {e}")
        return None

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

@app.get("/stats/exports")
async def get_export_stats():
    """
    Retorna el contador global de horarios exportados desde Supabase.
    """
    contador = obtener_contador()
    return {
        "status": "success",
        "total_exports": contador
    }

@app.post("/stats/increment-export")
async def increment_export():
    """
    Incrementa el contador de exportaciones en Supabase.
    """
    nuevo_contador = incrementar_contador()
    if nuevo_contador is not None:
        return {
            "status": "success",
            "total_exports": nuevo_contador
        }
    else:
        return {
            "status": "error",
            "message": "Error incrementando contador",
            "total_exports": obtener_contador()
        }

@app.post("/share-schedule")
async def share_schedule(payload: Dict[str, Any] = Body(...)):
    """
    Guarda un calendario en Supabase y retorna un ID único para compartir.
    
    payload: {
        "schedule_data": { ... datos del calendario ... }
    }
    """
    try:
        schedule_data = payload.get("schedule_data")
        
        if not schedule_data:
            return {"status": "error", "message": "No se proporcionaron datos del calendario"}
        
        # Insertar en Supabase
        response = supabase.table('shared_schedules').insert({
            'schedule_data': schedule_data
        }).execute()
        
        if response.data and len(response.data) > 0:
            share_id = response.data[0]['id']
            return {
                "status": "success",
                "share_id": share_id,
                "share_url": f"https://osmarghz.github.io/Que-Horario-Elijo-Web/#/shared/{share_id}"
            }
        else:
            return {"status": "error", "message": "Error guardando calendario"}
            
    except Exception as e:
        print(f"Error compartiendo calendario: {e}")
        return {"status": "error", "message": f"Error: {str(e)}"}

@app.get("/shared-schedule/{share_id}")
async def get_shared_schedule(share_id: str):
    """
    Obtiene un calendario compartido por su ID.
    Verifica que no haya expirado (6 meses).
    """
    try:
        # Consultar calendario
        response = supabase.table('shared_schedules').select('*').eq('id', share_id).execute()
        
        if not response.data or len(response.data) == 0:
            return {"status": "error", "message": "Calendario no encontrado"}
        
        schedule = response.data[0]
        
        # Verificar expiración
        expires_at = datetime.fromisoformat(schedule['expires_at'].replace('Z', '+00:00'))
        now = datetime.now(timezone.utc)
        
        if now > expires_at:
            return {"status": "error", "message": "Este link ha expirado"}
        
        return {
            "status": "success",
            "schedule_data": schedule['schedule_data'],
            "created_at": schedule['created_at'],
            "expires_at": schedule['expires_at']
        }
        
    except Exception as e:
        print(f"Error obteniendo calendario compartido: {e}")
        return {"status": "error", "message": f"Error: {str(e)}"}