-- Tabla para estadísticas de exportación
CREATE TABLE export_stats (
  id SERIAL PRIMARY KEY,
  export_counter INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insertar fila inicial con contador en 0
INSERT INTO export_stats (id, export_counter) VALUES (1, 0);

-- Tabla para calendarios compartidos con expiración de 6 meses
CREATE TABLE shared_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '6 months')
);

-- Índice para mejorar búsquedas por expiración
CREATE INDEX idx_shared_schedules_expires_at ON shared_schedules(expires_at);