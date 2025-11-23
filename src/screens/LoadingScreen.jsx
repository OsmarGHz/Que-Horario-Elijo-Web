// src/screens/LoadingScreen.jsx
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

function LoadingScreen() {
  return (
    <Box
      sx={{
        p: { xs: 4, sm: 6 }, // Padding generoso
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        textAlign: 'center'
      }}
    >
      {/* El spinner de carga de MUI */}
      <CircularProgress size={60} thickness={4} sx={{ color: '#1e3c72' }} />
      
      <Box>
        <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#1e3c72' }}>
          Analizando PDF...
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Estamos buscando las materias y horarios disponibles.
        </Typography>
      </Box>
    </Box>
  );
}

export default LoadingScreen;