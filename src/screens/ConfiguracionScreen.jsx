// src/screens/ConfiguracionScreen.jsx
import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import NavigationButtons from '../components/NavigationButtons';

const diasSemana = [
    { id: 'L', nombre: 'Lunes' },
    { id: 'A', nombre: 'Martes' },
    { id: 'M', nombre: 'Miércoles' },
    { id: 'J', nombre: 'Jueves' },
    { id: 'V', nombre: 'Viernes' },
    { id: 'S', nombre: 'Sábado' },
    { id: 'D', nombre: 'Domingo' }
];

function ConfiguracionScreen({ onGenerarClick, totalMateriasSeleccionadas = 6, onVolverAtras, onVolverInicio }) {
    // Usar el total de materias seleccionadas como límite, mínimo 1
    const maxLimit = Math.max(1, totalMateriasSeleccionadas);

    // Permitir strings vacíos para mejor UX
    const [minMaterias, setMinMaterias] = useState('1');
    const [maxMaterias, setMaxMaterias] = useState(maxLimit.toString());
    const [maxHorasEstancia, setMaxHorasEstancia] = useState('10');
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
    const [diasExpandidos, setDiasExpandidos] = useState({});

    const handleDiaToggle = (diaId) => {
        const nuevoHabilitado = !restriccionesDias[diaId].habilitado;
        setRestriccionesDias(prev => ({
            ...prev,
            [diaId]: {
                ...prev[diaId],
                habilitado: nuevoHabilitado
            }
        }));
        if (!nuevoHabilitado) {
            setDiasExpandidos(prev => ({ ...prev, [diaId]: false }));
        }
    };

    const handleAccordionChange = (diaId) => (_event, isExpanded) => {
        if (!restriccionesDias[diaId].habilitado) return;
        setDiasExpandidos(prev => ({ ...prev, [diaId]: isExpanded }));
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

    // Validación: ajustar automáticamente si min > max
    const handleMinChange = (value) => {
        setMinMaterias(value);
        // Si el nuevo mínimo es mayor que el máximo actual, ajustar el máximo
        if (parseInt(value) > parseInt(maxMaterias)) {
            setMaxMaterias(value);
        }
    };

    const handleMaxChange = (value) => {
        setMaxMaterias(value);
        // Si el nuevo máximo es menor que el mínimo actual, ajustar el mínimo
        if (parseInt(value) < parseInt(minMaterias)) {
            setMinMaterias(value);
        }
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
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField
                        select
                        fullWidth
                        label="Mínimo"
                        value={minMaterias}
                        onChange={(e) => handleMinChange(e.target.value)}
                        variant="outlined"
                    >
                        {Array.from({ length: maxLimit }, (_, i) => i + 1).map(num => (
                            <MenuItem key={num} value={num.toString()}>{num}</MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        select
                        fullWidth
                        label="Máximo"
                        value={maxMaterias}
                        onChange={(e) => handleMaxChange(e.target.value)}
                        variant="outlined"
                    >
                        {Array.from({ length: maxLimit - parseInt(minMaterias) + 1 }, (_, i) => parseInt(minMaterias) + i).map(num => (
                            <MenuItem key={num} value={num.toString()}>{num}</MenuItem>
                        ))}
                    </TextField>
                </Box>
            </Box>

            <Divider sx={{ width: '100%', maxWidth: 500 }} />

            {/* Horas máximas de estancia */}
            <Box sx={{ width: '100%', maxWidth: 500 }}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                    Horas Máximas de Estancia
                </Typography>
                <FormControl fullWidth variant="outlined">
                    <InputLabel id="campus-hours-label">Horas máximas diarias</InputLabel>
                    <Select
                        labelId="campus-hours-label"
                        value={maxHorasEstancia}
                        label="Horas máximas diarias"
                        onChange={(e) => setMaxHorasEstancia(e.target.value)}
                        sx={{ width: '100%', minWidth: '100%' }}
                    >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(num => (
                            <MenuItem key={num} value={num.toString()}>{num} {num === 1 ? 'hora' : 'horas'}</MenuItem>
                        ))}
                    </Select>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                        Tiempo total desde la primera hasta la última clase del día (incluye huecos libres)
                    </Typography>
                </FormControl>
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

                        {diasSemana.map(dia => {
                            const diaHabilitado = restriccionesDias[dia.id].habilitado;
                            return (
                            <Accordion
                                key={dia.id}
                                expanded={diaHabilitado && Boolean(diasExpandidos[dia.id])}
                                onChange={handleAccordionChange(dia.id)}
                                sx={{
                                    bgcolor: diaHabilitado ? 'rgba(255,255,255,0.7)' : 'rgba(200,200,200,0.3)',
                                    mb: 1
                                }}
                            >
                                <AccordionSummary
                                    expandIcon={
                                        <ExpandMoreIcon sx={{ opacity: diaHabilitado ? 1 : 0.3 }} />
                                    }
                                    sx={{ cursor: diaHabilitado ? 'pointer' : 'default' }}
                                >
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={diaHabilitado}
                                                onChange={() => handleDiaToggle(dia.id)}
                                            />
                                        }
                                        label={
                                            <Typography
                                                sx={{
                                                    fontWeight: 'bold',
                                                    color: diaHabilitado ? 'text.primary' : 'text.disabled'
                                                }}
                                            >
                                                {dia.nombre}
                                            </Typography>
                                        }
                                        onClick={(e) => e.stopPropagation()}
                                        onFocus={(e) => e.stopPropagation()}
                                        sx={{ cursor: 'pointer' }}
                                    />
                                </AccordionSummary>

                                {diaHabilitado && (
                                    <AccordionDetails>
                                        <Grid container spacing={2}>
                                            <Grid size={{ xs: 6 }}>
                                                <TextField
                                                    fullWidth
                                                    type="time"
                                                    label="Hora inicio"
                                                    value={restriccionesDias[dia.id].horaInicio}
                                                    onChange={(e) => handleHoraChange(dia.id, 'horaInicio', e.target.value)}
                                                    slotProps={{ inputLabel: { shrink: true } }}
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 6 }}>
                                                <TextField
                                                    fullWidth
                                                    type="time"
                                                    label="Hora fin"
                                                    value={restriccionesDias[dia.id].horaFin}
                                                    onChange={(e) => handleHoraChange(dia.id, 'horaFin', e.target.value)}
                                                    slotProps={{ inputLabel: { shrink: true } }}
                                                />
                                            </Grid>
                                        </Grid>
                                    </AccordionDetails>
                                )}
                            </Accordion>
                            );
                        })}
                    </Box>
                )}
            </Box>

            <Button
                variant="contained"
                size="large"
                endIcon={<CalendarMonthIcon />}
                onClick={handleGenerar}
                sx={{ px: 4, borderRadius: 50, background: '#1e3c72' }}
            >
                Generar Horarios
            </Button>

            <NavigationButtons onVolverAtras={onVolverAtras} onVolverInicio={onVolverInicio} />
        </Box>
    );
}

export default ConfiguracionScreen;
