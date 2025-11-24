import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import HomeIcon from '@mui/icons-material/Home';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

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
    </Box>
  );
}

export default ErrorScreen;
