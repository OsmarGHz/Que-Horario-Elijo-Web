-- Database Schema for ¿Qué Horario Elijo?
-- PostgreSQL (Supabase)

-- ============================================
-- Tabla: export_stats
-- Propósito: Almacenar contador global de exportaciones
-- ============================================

CREATE TABLE export_stats (
  id SERIAL PRIMARY KEY,
  export_counter INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insertar fila inicial con contador en 0
INSERT INTO export_stats (id, export_counter) VALUES (1, 0);

-- Incremento atómico para evitar condiciones de carrera entre peticiones simultáneas
CREATE OR REPLACE FUNCTION increment_export_counter()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  nuevo_valor INTEGER;
BEGIN
  UPDATE export_stats
  SET export_counter = export_counter + 1,
      updated_at = NOW()
  WHERE id = 1
  RETURNING export_counter INTO nuevo_valor;
  RETURN nuevo_valor;
END;
$$;

REVOKE ALL ON FUNCTION increment_export_counter() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION increment_export_counter() TO service_role;

-- ============================================
-- Tabla: shared_schedules
-- Propósito: Almacenar calendarios compartidos con expiración de 6 meses
-- ============================================

CREATE TABLE shared_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '6 months')
);

-- Índice para mejorar búsquedas por expiración
CREATE INDEX idx_shared_schedules_expires_at ON shared_schedules(expires_at);

-- ============================================
-- Seguridad (Row Level Security)
-- ============================================

-- Permitir lectura pública del contador; las escrituras pasan solo por el backend (service_role)
ALTER TABLE export_stats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Lectura pública del contador"
ON export_stats
FOR SELECT
TO anon
USING (id = 1);

-- Bloquear acceso directo con la llave pública anon; solo el backend (service_role) lee/escribe
ALTER TABLE shared_schedules ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Notas de Implementación
-- ============================================

-- export_stats:
--   - Solo debe existir una fila (id=1)
--   - export_counter se incrementa con cada exportación (Excel/JSON/Calendar/Share)
--   - updated_at se actualiza automáticamente mediante increment_export_counter()

-- shared_schedules:
--   - UUID v4 garantiza identificadores únicos e impredecibles
--   - JSONB permite almacenar estructura completa del calendario validado
--   - expires_at se calcula automáticamente (6 meses desde NOW())
--   - Verificación de expiración se hace en el backend al consultar
