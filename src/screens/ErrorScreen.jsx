import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import NavigationButtons from '../components/NavigationButtons';

function ErrorScreen({ titulo, mensaje, onVolverInicio, onVolverAtras }) {
  return (
    <Box
      sx={{
        p: { xs: 3, sm: 5 },
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        textAlign: 'center',
        minHeight: 300
      }}
    >
      <ErrorOutlineIcon
        sx={{
          fontSize: 80,
          color: '#d32f2f',
          animation: 'pulse 2s ease-in-out infinite',
          '@keyframes pulse': {
            '0%, 100%': { opacity: 1 },
            '50%': { opacity: 0.5 }
          }
        }}
      />

      <Typography
        variant="h4"
        sx={{
          fontWeight: 'bold',
          color: '#d32f2f',
          fontSize: { xs: '1.5rem', md: '2rem' }
        }}
      >
        {titulo || 'Oops! Algo salió mal'}
      </Typography>

      <Typography
        variant="body1"
        sx={{
          opacity: 0.8,
          color: '#1e293b',
          maxWidth: 600,
          fontSize: { xs: '0.9rem', md: '1rem' }
        }}
      >
        {mensaje || 'Ha ocurrido un error inesperado. Por favor, intenta nuevamente.'}
      </Typography>

      <NavigationButtons onVolverAtras={onVolverAtras} onVolverInicio={onVolverInicio} />
    </Box>
  );
}

export default ErrorScreen;
