// src/screens/HorariosScreen.jsx
import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import DownloadIcon from '@mui/icons-material/Download';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';

const DIAS_SEMANA = ['L', 'M', 'A', 'J', 'V', 'S', 'D'];
const NOMBRES_DIAS = {
  'L': 'Lunes',
  'M': 'Martes',
  'A': 'Miércoles',
  'J': 'Jueves',
  'V': 'Viernes',
  'S': 'Sábado',
  'D': 'Domingo'
};

const COLORES_MATERIAS = [
  '#3f51b5', '#e91e63', '#009688', '#ff9800', '#9c27b0',
  '#4caf50', '#f44336', '#00bcd4', '#ffc107', '#673ab7'
];

function HorariosScreen({ combinaciones = [] }) {
  const [indiceActual, setIndiceActual] = useState(0);

  if (!combinaciones || combinaciones.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="error">
          No se generaron horarios válidos.
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Intenta ajustar las restricciones o seleccionar más materias.
        </Typography>
      </Box>
    );
  }

  const combinacionActual = combinaciones[indiceActual];

  const handleAnterior = () => {
    setIndiceActual((prev) => (prev > 0 ? prev - 1 : combinaciones.length - 1));
  };

  const handleSiguiente = () => {
    setIndiceActual((prev) => (prev < combinaciones.length - 1 ? prev + 1 : 0));
  };

  // Construir estructura del calendario
  const construirCalendario = () => {
    const calendario = {};
    
    // Inicializar días
    DIAS_SEMANA.forEach(dia => {
      calendario[dia] = [];
    });

    // Agregar bloques por materia
    combinacionActual.forEach((materia, idx) => {
      const color = COLORES_MATERIAS[idx % COLORES_MATERIAS.length];
      
      materia.bloques.forEach(bloque => {
        calendario[bloque.dia].push({
          ...bloque,
          materia: materia.materia,
          nrc: materia.nrc,
          color: color
        });
      });
    });

    // Ordenar bloques por hora de inicio
    Object.keys(calendario).forEach(dia => {
      calendario[dia].sort((a, b) => {
        return a.inicio.localeCompare(b.inicio);
      });
    });

    return calendario;
  };

  const calendario = construirCalendario();

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3, md: 4 },
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        width: '100%'
      }}
    >
      {/* Header */}
      <Box sx={{ textAlign: 'center', width: '100%' }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1e3c72' }}>
          Horarios Generados
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {combinaciones.length} combinación{combinaciones.length !== 1 ? 'es' : ''} disponible{combinaciones.length !== 1 ? 's' : ''}
        </Typography>
      </Box>

      {/* Navegación del carrusel */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <IconButton 
          onClick={handleAnterior}
          sx={{ bgcolor: 'rgba(30,60,114,0.1)' }}
        >
          <ArrowBackIcon />
        </IconButton>
        
        <Typography variant="h6" sx={{ minWidth: 120, textAlign: 'center' }}>
          {indiceActual + 1} / {combinaciones.length}
        </Typography>
        
        <IconButton 
          onClick={handleSiguiente}
          sx={{ bgcolor: 'rgba(30,60,114,0.1)' }}
        >
          <ArrowForwardIcon />
        </IconButton>
      </Box>

      {/* Materias en esta combinación */}
      <Box sx={{ width: '100%', maxWidth: 900 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
          Materias ({combinacionActual.length}):
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {combinacionActual.map((materia, idx) => (
            <Chip
              key={materia.nrc}
              label={`${materia.materia} - ${materia.profesor}`}
              sx={{
                bgcolor: COLORES_MATERIAS[idx % COLORES_MATERIAS.length],
                color: 'white',
                fontWeight: 'bold'
              }}
            />
          ))}
        </Box>
      </Box>

      {/* Calendario semanal */}
      <Paper 
        elevation={3}
        sx={{ 
          width: '100%', 
          maxWidth: 900, 
          p: 2,
          bgcolor: 'rgba(255,255,255,0.9)',
          overflowX: 'auto'
        }}
      >
        <Grid container spacing={1}>
          {DIAS_SEMANA.map(dia => (
            <Grid item xs={12} sm key={dia}>
              <Box
                sx={{
                  minWidth: 100,
                  border: '1px solid #ddd',
                  borderRadius: 1,
                  overflow: 'hidden'
                }}
              >
                {/* Encabezado del día */}
                <Box
                  sx={{
                    bgcolor: '#1e3c72',
                    color: 'white',
                    p: 1,
                    textAlign: 'center',
                    fontWeight: 'bold',
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }}
                >
                  {NOMBRES_DIAS[dia]}
                </Box>

                {/* Bloques del día */}
                <Box sx={{ p: 1, minHeight: 200, bgcolor: '#f5f5f5' }}>
                  {calendario[dia].length === 0 ? (
                    <Typography 
                      variant="body2" 
                      color="text.secondary"
                      sx={{ textAlign: 'center', py: 2 }}
                    >
                      Sin clases
                    </Typography>
                  ) : (
                    calendario[dia].map((bloque, idx) => (
                      <Paper
                        key={idx}
                        elevation={2}
                        sx={{
                          p: 1,
                          mb: 1,
                          bgcolor: bloque.color,
                          color: 'white',
                          fontSize: '0.75rem'
                        }}
                      >
                        <Typography sx={{ fontWeight: 'bold', fontSize: '0.8rem' }}>
                          {bloque.materia}
                        </Typography>
                        <Typography sx={{ fontSize: '0.7rem' }}>
                          {bloque.inicio} - {bloque.fin}
                        </Typography>
                        <Typography sx={{ fontSize: '0.7rem' }}>
                          {bloque.salon}
                        </Typography>
                      </Paper>
                    ))
                  )}
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Botón de descarga */}
      <Button
        variant="outlined"
        startIcon={<DownloadIcon />}
        sx={{ borderRadius: 50, borderColor: '#1e3c72', color: '#1e3c72' }}
      >
        Descargar Horario
      </Button>
    </Box>
  );
}

export default HorariosScreen;
