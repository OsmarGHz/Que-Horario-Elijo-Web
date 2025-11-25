// src/screens/ConfiguracionScreen.jsx
import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';

const diasSemana = [
  { id: 'L', nombre: 'Lunes' },
  { id: 'A', nombre: 'Martes' },
  { id: 'M', nombre: 'Miércoles' },
  { id: 'J', nombre: 'Jueves' },
  { id: 'V', nombre: 'Viernes' },
  { id: 'S', nombre: 'Sábado' },
  { id: 'D', nombre: 'Domingo' }
];

function ConfiguracionScreen({ onGenerarClick }) {
  const [minMaterias, setMinMaterias] = useState(3);
  const [maxMaterias, setMaxMaterias] = useState(6);
  const [maxHorasEstancia, setMaxHorasEstancia] = useState(10);
  const [habilitarRestricciones, setHabilitarRestricciones] = useState(false);
  
  // Estado para restricciones por día: { L: { habilitado: true, horaInicio: '07:00', horaFin: '22:00' }, ... }
  const [restriccionesDias, setRestriccionesDias] = useState(
    diasSemana.reduce((acc, dia) => {
      acc[dia.id] = {
        habilitado: true,
        horaInicio: '07:00',
        horaFin: '22:00'
      };
      return acc;
    }, {})
  );

  const handleDiaToggle = (diaId) => {
    setRestriccionesDias(prev => ({
      ...prev,
      [diaId]: {
        ...prev[diaId],
        habilitado: !prev[diaId].habilitado
      }
    }));
  };

  const handleHoraChange = (diaId, tipo, valor) => {
    setRestriccionesDias(prev => ({
      ...prev,
      [diaId]: {
        ...prev[diaId],
        [tipo]: valor
      }
    }));
  };

  const handleGenerar = () => {
    const config = {
      minMaterias: parseInt(minMaterias),
      maxMaterias: parseInt(maxMaterias),
      maxHorasEstancia: parseInt(maxHorasEstancia),
      restricciones: habilitarRestricciones ? restriccionesDias : null
    };
    
    onGenerarClick(config);
  };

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
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1e3c72' }}>
          Configuración
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Ajusta las preferencias para generar tus horarios.
        </Typography>
      </Box>

      {/* Cantidad de materias */}
      <Box sx={{ width: '100%', maxWidth: 500 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
          Cantidad de Materias
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <TextField
              fullWidth
              type="number"
              label="Mínimo"
              value={minMaterias}
              onChange={(e) => setMinMaterias(Math.max(1, parseInt(e.target.value) || 1))}
              inputProps={{ min: 1 }}
              variant="outlined"
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              type="number"
              label="Máximo"
              value={maxMaterias}
              onChange={(e) => setMaxMaterias(Math.max(parseInt(minMaterias), parseInt(e.target.value) || 1))}
              inputProps={{ min: minMaterias }}
              variant="outlined"
            />
          </Grid>
        </Grid>
      </Box>

      <Divider sx={{ width: '100%', maxWidth: 500 }} />

      {/* Horas máximas de estancia */}
      <Box sx={{ width: '100%', maxWidth: 500 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
          Horas Máximas de Estancia
        </Typography>
        <TextField
          fullWidth
          type="number"
          label="Horas máximas diarias en la universidad"
          value={maxHorasEstancia}
          onChange={(e) => setMaxHorasEstancia(Math.max(1, parseInt(e.target.value) || 1))}
          inputProps={{ min: 1, max: 24 }}
          variant="outlined"
          helperText="Tiempo total desde la primera hasta la última clase del día (incluye huecos libres)"
        />
      </Box>

      <Divider sx={{ width: '100%', maxWidth: 500 }} />

      {/* Restricciones de horario */}
      <Box sx={{ width: '100%', maxWidth: 500 }}>
        <FormControlLabel
          control={
            <Checkbox 
              checked={habilitarRestricciones}
              onChange={(e) => setHabilitarRestricciones(e.target.checked)}
            />
          }
          label={
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              Habilitar restricciones de horario
            </Typography>
          }
        />

        {habilitarRestricciones && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Selecciona los días y horarios en los que puedes tomar clases:
            </Typography>
            
            {diasSemana.map(dia => (
              <Accordion 
                key={dia.id}
                disabled={!restriccionesDias[dia.id].habilitado}
                sx={{ 
                  bgcolor: restriccionesDias[dia.id].habilitado ? 'rgba(255,255,255,0.7)' : 'rgba(200,200,200,0.3)',
                  mb: 1
                }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={restriccionesDias[dia.id].habilitado}
                        onChange={() => handleDiaToggle(dia.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    }
                    label={<Typography sx={{ fontWeight: 'bold' }}>{dia.nombre}</Typography>}
                    onClick={(e) => e.stopPropagation()}
                  />
                </AccordionSummary>
                
                {restriccionesDias[dia.id].habilitado && (
                  <AccordionDetails>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          type="time"
                          label="Hora inicio"
                          value={restriccionesDias[dia.id].horaInicio}
                          onChange={(e) => handleHoraChange(dia.id, 'horaInicio', e.target.value)}
                          InputLabelProps={{ shrink: true }}
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          type="time"
                          label="Hora fin"
                          value={restriccionesDias[dia.id].horaFin}
                          onChange={(e) => handleHoraChange(dia.id, 'horaFin', e.target.value)}
                          InputLabelProps={{ shrink: true }}
                        />
                      </Grid>
                    </Grid>
                  </AccordionDetails>
                )}
              </Accordion>
            ))}
          </Box>
        )}
      </Box>

      <Button
        variant="contained"
        size="large"
        endIcon={<CalendarMonthIcon />}
        onClick={handleGenerar}
        sx={{ mt: 2, px: 4, borderRadius: 50, background: '#1e3c72' }}
      >
        Generar Horarios
      </Button>
    </Box>
  );
}

export default ConfiguracionScreen;
