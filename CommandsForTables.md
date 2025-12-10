-- Tabla para estadísticas de exportación
CREATE TABLE export_stats (
  id SERIAL PRIMARY KEY,
  export_counter INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insertar fila inicial con contador en 0
INSERT INTO export_stats (id, export_counter) VALUES (1, 0);

