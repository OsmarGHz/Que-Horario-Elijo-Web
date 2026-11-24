// Configuración y utilidades compartidas para hablar con la API del backend.
export const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

export const MAX_PDF_BYTES = 4 * 1024 * 1024;
export const MAX_SECCIONES_SELECCIONADAS = 20;

export function normalizarMateria(nombre) {
  return String(nombre || '').trim().replace(/\s+/g, ' ').toUpperCase();
}

export function extraerMensajeError(data, fallback) {
  if (data && typeof data.message === 'string' && data.message.trim()) {
    return data.message;
  }
  if (data && typeof data.detail === 'string' && data.detail.trim()) {
    return data.detail;
  }
  return fallback;
}
