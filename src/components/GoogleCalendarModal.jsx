import { useState, useEffect, useCallback } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import AddCircleIcon from '@mui/icons-material/AddCircle';

function GoogleCalendarModal({ open, onClose, materias, isSignedIn, onSignIn, onEnviar, onObtenerCalendarios, onCrearCalendario }) {
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState(false);
  const [calendarios, setCalendarios] = useState([]);
  const [calendarioSeleccionado, setCalendarioSeleccionado] = useState('');
  const [mostrarNuevoCalendario, setMostrarNuevoCalendario] = useState(false);
  const [nombreNuevoCalendario, setNombreNuevoCalendario] = useState('');
  const [cargandoCalendarios, setCargandoCalendarios] = useState(false);

  const cargarCalendarios = useCallback(async () => {
    try {
      setCargandoCalendarios(true);
      const cals = await onObtenerCalendarios();
      
      if (cals && cals.length > 0) {
        // Primero actualizar el array de calendarios
        setCalendarios(cals);
        // Luego seleccionar el calendario (en el siguiente render)
        const principal = cals.find(cal => cal.primary);
        const idSeleccionado = principal ? principal.id : cals[0].id;
        setCalendarioSeleccionado(idSeleccionado);
      } else {
        // Si no hay calendarios, usar valores por defecto
        const defaultCal = { id: 'primary', summary: 'Calendario principal', primary: true };
        setCalendarios([defaultCal]);
        setCalendarioSeleccionado('primary');
      }
    } catch (err) {
      console.error('Error al cargar calendarios:', err);
      // Si hay error, usar valores por defecto
      const defaultCal = { id: 'primary', summary: 'Calendario principal', primary: true };
      setCalendarios([defaultCal]);
      setCalendarioSeleccionado('primary');
    } finally {
      setCargandoCalendarios(false);
    }
  }, [onObtenerCalendarios]);

  useEffect(() => {
    if (isSignedIn && open) {
      cargarCalendarios();
    }
  }, [isSignedIn, open, cargarCalendarios]);

  const handleCrearCalendario = async () => {
    if (!nombreNuevoCalendario.trim()) {
      setError('Ingresa un nombre para el calendario');
      return;
    }

    try {
      setCargando(true);
      const nuevoCalendario = await onCrearCalendario(nombreNuevoCalendario, `Horario creado automáticamente - ${new Date().toLocaleDateString()}`);
      await cargarCalendarios();
      setCalendarioSeleccionado(nuevoCalendario.id);
      setMostrarNuevoCalendario(false);
      setNombreNuevoCalendario('');
      setError('');
    } catch {
      setError('Error al crear el calendario');
    } finally {
      setCargando(false);
    }
  };

  const handleEnviar = async () => {
    if (!fechaInicio || !fechaFin) {
      setError('Por favor, completa ambas fechas');
      return;
    }

    if (new Date(fechaInicio) >= new Date(fechaFin)) {
      setError('La fecha de inicio debe ser anterior a la fecha de fin');
      return;
    }

    setCargando(true);
    setError('');

    try {
      await onEnviar(fechaInicio, fechaFin, calendarioSeleccionado);
      setExito(true);
      setTimeout(() => {
        handleClose();
      }, 2000);
    } catch (err) {
      setError(err.message || 'Error al enviar horarios a Google Calendar');
    } finally {
      setCargando(false);
    }
  };

  const handleClose = () => {
    setFechaInicio('');
    setFechaFin('');
    setError('');
    setExito(false);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ bgcolor: '#1e3c72', color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
        <CalendarTodayIcon />
        Enviar a Google Calendar
      </DialogTitle>
      
      <DialogContent sx={{ mt: 2 }}>
        {!isSignedIn ? (
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <Typography variant="body1" sx={{ mb: 2 }}>
              Debes iniciar sesión con tu cuenta de Google para continuar.
            </Typography>
            <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary', fontStyle: 'italic' }}>
              El aviso "Google no verificó la App", es normal por los permisos de calendario requeridos. Únicamente se usan para crear eventos o calendarios nuevos.
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={onSignIn}
              sx={{
                bgcolor: '#4285f4',
                '&:hover': { bgcolor: '#1a73e8' }
              }}
            >
              Iniciar Sesión con Google
            </Button>
          </Box>
        ) : (
          <>
            <Typography variant="body2" sx={{ mb: 3, color: 'text.secondary' }}>
              Se crearán {materias.length} materias con eventos recurrentes en tu calendario de Google.
              Configura el período del semestre:
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            {exito && (
              <Alert severity="success" sx={{ mb: 2 }}>
                ¡Horarios enviados exitosamente a Google Calendar!
              </Alert>
            )}

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* Selector de calendario */}
              <FormControl fullWidth disabled={cargando || exito || cargandoCalendarios}>
                <InputLabel>Calendario de destino</InputLabel>
                <Select
                  value={calendarioSeleccionado || ''}
                  label="Calendario de destino"
                  onChange={(e) => {
                    const valor = e.target.value;
                    console.log('Valor seleccionado:', valor);
                    if (valor === 'CREAR_NUEVO') {
                      setMostrarNuevoCalendario(true);
                    } else {
                      setCalendarioSeleccionado(valor);
                      console.log('Calendario establecido:', valor);
                    }
                  }}
                >
                  {cargandoCalendarios && (
                    <MenuItem value="" disabled>
                      <CircularProgress size={16} sx={{ mr: 1 }} />
                      Cargando calendarios...
                    </MenuItem>
                  )}
                  
                  {!cargandoCalendarios && calendarios.length > 0 && calendarios.map((cal) => (
                    <MenuItem key={cal.id} value={cal.id}>
                      {cal.summary} {cal.primary ? '(Principal)' : ''}
                    </MenuItem>
                  ))}
                  
                  {!cargandoCalendarios && calendarios.length > 0 && (
                    <MenuItem value="CREAR_NUEVO">
                      <AddCircleIcon sx={{ mr: 1, fontSize: 18 }} />
                      Crear nuevo calendario...
                    </MenuItem>
                  )}
                  
                  {!cargandoCalendarios && calendarios.length === 0 && (
                    <MenuItem value="" disabled>
                      No se pudieron cargar los calendarios
                    </MenuItem>
                  )}
                </Select>
              </FormControl>

              {/* Formulario para crear nuevo calendario */}
              {mostrarNuevoCalendario && (
                <Box sx={{ 
                  p: 2, 
                  bgcolor: '#f5f5f5', 
                  borderRadius: 1,
                  display: 'flex',
                  gap: 1,
                  alignItems: 'flex-start'
                }}>
                  <TextField
                    label="Nombre del nuevo calendario"
                    value={nombreNuevoCalendario}
                    onChange={(e) => setNombreNuevoCalendario(e.target.value)}
                    placeholder="Ej: Horario UCOL 2025-1"
                    fullWidth
                    size="small"
                  />
                  <Button
                    variant="contained"
                    size="small"
                    onClick={handleCrearCalendario}
                    disabled={cargando || !nombreNuevoCalendario.trim()}
                    sx={{ minWidth: 'auto', px: 2 }}
                  >
                    Crear
                  </Button>
                  <Button
                    size="small"
                    onClick={() => {
                      setMostrarNuevoCalendario(false);
                      setNombreNuevoCalendario('');
                      setCalendarioSeleccionado('primary');
                    }}
                    disabled={cargando}
                  >
                    Cancelar
                  </Button>
                </Box>
              )}

              <TextField
                label="Fecha de Inicio del Semestre"
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
                disabled={cargando || exito}
              />

              <TextField
                label="Fecha de Fin del Semestre"
                type="date"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
                disabled={cargando || exito}
              />

              <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                Los eventos se repetirán semanalmente durante este período
              </Typography>
            </Box>
          </>
        )}
      </DialogContent>

      {isSignedIn && (
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} disabled={cargando}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={handleEnviar}
            disabled={cargando || exito || !fechaInicio || !fechaFin || !calendarioSeleccionado}
            sx={{
              bgcolor: '#4285f4',
              '&:hover': { bgcolor: '#1a73e8' }
            }}
          >
            {cargando ? (
              <>
                <CircularProgress size={20} sx={{ mr: 1, color: 'white' }} />
                Enviando...
              </>
            ) : exito ? (
              '¡Enviado!'
            ) : (
              'Enviar a Calendar'
            )}
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
}

export default GoogleCalendarModal;
