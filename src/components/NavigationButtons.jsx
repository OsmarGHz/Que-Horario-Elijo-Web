// src/components/NavigationButtons.jsx
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import HomeIcon from '@mui/icons-material/Home';

/**
 * Componente reutilizable para botones de navegación
 * @param {Function} onVolverAtras - Callback para volver a la pantalla anterior (opcional)
 * @param {Function} onVolverInicio - Callback para volver al inicio
 */
function NavigationButtons({ onVolverAtras, onVolverInicio }) {
    return (
        <Box
            sx={{
                display: 'flex',
                gap: 2,
                mt: 2,
                flexDirection: { xs: 'column', sm: 'row' },
                width: { xs: '100%', sm: 'auto' }
            }}
        >
            {onVolverAtras && (
                <Button
                    variant="outlined"
                    size="large"
                    onClick={onVolverAtras}
                    startIcon={<ArrowBackIcon />}
                    sx={{
                        px: 4,
                        borderRadius: 50,
                        borderColor: '#1e3c72',
                        color: '#1e3c72',
                        '&:hover': {
                            borderColor: '#2a5298',
                            bgcolor: 'rgba(30,60,114,0.05)'
                        }
                    }}
                >
                    Volver Atrás
                </Button>
            )}

            <Button
                variant="contained"
                size="large"
                onClick={onVolverInicio}
                startIcon={<HomeIcon />}
                sx={{
                    px: 4,
                    borderRadius: 50,
                    background: '#1e3c72',
                    '&:hover': { background: '#2a5298' }
                }}
            >
                Volver al Inicio
            </Button>
        </Box>
    );
}

export default NavigationButtons;
