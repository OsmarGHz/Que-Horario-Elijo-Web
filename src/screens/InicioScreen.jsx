import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper'; // 1. Importamos Paper
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'; // 2. Importamos un icono

function InicioScreen({ onComenzarClick }) {
  return (
    <Box
      sx={{
        // Mantenemos el Box para centrar el contenido
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        // 'mt: 4' lo movimos al <Container> de App.jsx, así que aquí 
        // podemos usar un padding top para centrarlo mejor en la vista.
        pt: 8, // 'pt' es 'padding-top'
      }}
    >
      {/* 3. Usamos Paper como un contenedor tipo "tarjeta" */}
      {/* <Paper
        elevation={3} // Le da una sombra sutil
        sx={{
          p: 20, // 'p' es 'padding'. Añade espacio interno
          py: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2, // Espacio entre los elementos internos
          borderRadius: 2, // Redondea las esquinas
        }}
      > */}
      <Paper
        elevation={3}
        sx={{
          p: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          borderRadius: 2,

          // --- AGREGA ESTAS LÍNEAS PARA LA TRANSPARENCIA ---
          backgroundColor: 'rgba(255, 255, 255, 0.75)', // 75% opaco
          backdropFilter: 'blur(20px)',                // Más borrosidad
          // ------------------------------------------------
        }}
      >
        {/* Tu título */}
        <Typography variant="h3" component="h1">
          ¿Que Horario Elijo?
        </Typography>

        {/* 4. Añadimos un subtítulo para darle más contexto */}
        <Typography variant="h6" component="h2" color="text.secondary">
          Tu asistente de horarios
        </Typography>

        {/* Tu botón */}
        <Button
          variant="contained"
          size="large"
          onClick={onComenzarClick}
          // 5. Añadimos un icono al final del botón
          endIcon={<ArrowForwardIcon />}
          sx={{ mt: 2 }} // Un pequeño margen superior para el botón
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