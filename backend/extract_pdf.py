import pymupdf  # PyMuPDF (versión moderna)
import pandas as pd
import re

def extract_schedule_text(pdf_path):
    """
    Abre el PDF y extrae el texto usando PyMuPDF.
    """
    schedule_text = ""
    try:
        with pymupdf.open(pdf_path) as pdf_document:
            for page_num in range(pdf_document.page_count):
                page = pdf_document.load_page(page_num)
                schedule_text += page.get_textpage().extractText()
        return schedule_text
    except Exception as e:
        print(f"Error al extraer texto: {e}")
        return ""

def parse_schedule_text(text):
    """
    Analiza el texto y devuelve un DataFrame.
    """
    pattern = re.compile(r"(\d{5})\s+([A-Z0-9]{4,})\s+(.+?)\s+(\d{1,2}\.\d{2}-\d{1,2}\.\d{2})")
    
    matches = pattern.findall(text)
    schedule_data = []

    for match in matches:
        schedule_data.append({
            "nrc": match[0],
            "clave": match[1],
            "materia": match[2].strip(),
            "profesor": "Pendiente",
            "horario": match[3]
        })
    
    df = pd.DataFrame(schedule_data)
    return df

def procesar_pdf(pdf_path):
    """
    Función principal que usa PyMuPDF.
    """
    texto = extract_schedule_text(pdf_path)
    df = parse_schedule_text(texto)
    return df