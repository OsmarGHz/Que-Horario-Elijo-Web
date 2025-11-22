import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper'; // 1. Importamos Paper
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'; // 2. Importamos un icono

function InicioScreen({ onComenzarClick }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%', // Asegura que use el ancho disponible para centrarse
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, sm: 5, md: 8 },
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 3,
          borderRadius: 4,

          // --- ESTILO TARJETA MODO CLARO ---
          // Un poco más opaca que la navbar para que el contenido sea muy legible
          backgroundColor: 'rgba(255, 255, 255, 0.65)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.9)', // Borde blanco nítido
          boxShadow: '0 10px 40px -10px rgba(0, 0, 0, 0.1)', // Sombra elegante y suave
          color: '#1e293b'
        }}
      >
        <Typography
          variant="h2"
          component="h1"
          sx={{
            fontWeight: 'bold',
            // Texto responsivo también: más chico en celular
            fontSize: { xs: '2rem', md: '3.5rem' }
          }}
        >
          ¿Que Horario Elijo?
        </Typography>

        <Typography variant="h6" component="h2" sx={{ opacity: 0.8 }}>
          Tu asistente de horarios universitario
        </Typography>

        <Button
          variant="contained"
          size="large"
          onClick={onComenzarClick}
          endIcon={<ArrowForwardIcon />}
          sx={{
            mt: 2,
            px: 4, // Padding horizontal del botón extra grande
            borderRadius: 50, // Botón completamente redondo (tipo "pill")
            background: '#1e3c72', // Azul oscuro para resaltar sobre el vidrio
            '&:hover': { background: '#2a5298' }
          }}
        >
          Comenzar
        </Button>
      </Paper>
    </Box>
  );
}

export default InicioScreen;

/*
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

// ¡Es solo la función! No sabe nada del resto de la app.
function InicioScreen({ onComenzarClick }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <Typography variant="h3" component="h1">
        QueHorarioElijo
      </Typography>
      <Button variant="contained" size="large" onClick={onComenzarClick}>
        Comenzar
      </Button>
    </Box>
  );
}

export default InicioScreen;

*/