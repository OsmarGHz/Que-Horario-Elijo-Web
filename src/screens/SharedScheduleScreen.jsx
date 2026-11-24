// src/screens/SharedScheduleScreen.jsx
import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Button from '@mui/material/Button';
import HomeIcon from '@mui/icons-material/Home';
import HorariosScreen from './HorariosScreen.jsx';

import { API_URL, extraerMensajeError } from '../utils/api.js';

function SharedScheduleScreen({ shareId, onGoHome }) {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [scheduleData, setScheduleData] = useState(null);

    useEffect(() => {
        const fetchSharedSchedule = async () => {
            try {
                const response = await fetch(`${API_URL}/shared-schedule/${shareId}`);
                const data = await response.json().catch(() => ({}));

                if (response.ok && data.status === 'success') {
                    // Convertir los datos del backend al formato que espera HorariosScreen
                    const combinaciones = [data.schedule_data.horario.materias.map(materia => ({
                        nrc: materia.nrc,
                        materia: materia.nombre,
                        profesor: materia.profesor,
                        bloques: materia.bloques
                    }))];

                    setScheduleData(combinaciones);
                    setLoading(false);
                } else {
                    setError(extraerMensajeError(data, 'Error al cargar el calendario compartido'));
                    setLoading(false);
                }
            } catch (err) {
                console.error('Error fetching shared schedule:', err);
                setError('No se pudo conectar con el servidor');
                setLoading(false);
            }
        };

        if (shareId) {
            fetchSharedSchedule();
        }
    }, [shareId]);

    if (loading) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '60vh',
                    gap: 2
                }}
            >
                <CircularProgress size={60} />
                <Typography variant="h6">Cargando calendario compartido...</Typography>
            </Box>
        );
    }

    if (error) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '60vh',
                    gap: 3,
                    textAlign: 'center',
                    px: 2
                }}
            >
                <Typography variant="h4" color="error">
                    😔 Oops...
                </Typography>
                <Typography variant="h6">
                    {error}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    El link puede haber expirado (6 meses de antigüedad) o no ser válido.
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<HomeIcon />}
                    onClick={onGoHome}
                    sx={{ mt: 2 }}
                >
                    Ir al Inicio
                </Button>
            </Box>
        );
    }

    // Mostrar el calendario usando HorariosScreen
    return (
        <Box>
            <Box sx={{ pt: 6, textAlign: 'center' }}>
                <Typography variant="h5" sx={{ mb: 1 }}>
                    📅 Calendario Compartido
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Alguien compartió este horario contigo
                </Typography>
                <Button
                    variant="outlined"
                    startIcon={<HomeIcon />}
                    onClick={onGoHome}
                    sx={{
                        mt: 2,
                        borderRadius: 50,
                        borderColor: '#1e3c72',
                        color: '#1e3c72',
                        textTransform: 'none',
                        '&:hover': {
                            borderColor: '#1e3c72',
                            bgcolor: 'rgba(30,60,114,0.05)'
                        },
                        px: 3
                    }}
                >
                    Crear mi propio horario
                </Button>
            </Box>

            {scheduleData && <HorariosScreen combinaciones={scheduleData} hideHeader={true} hideShareButton={true} />}
        </Box >
    );
}

export default SharedScheduleScreen;
