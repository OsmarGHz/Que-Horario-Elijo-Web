import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import CssBaseline from '@mui/material/CssBaseline';

function App() {
  return (
    <>
      {/* CssBaseline resetea los estilos del navegador para que MUI se vea bien */}
      <CssBaseline />

      {/* Box es un contenedor. Usamos 'sx' para darle estilos.
          Esto centrará todo vertical y horizontalmente en la pantalla. */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh', // Ocupa toda la altura de la pantalla
          gap: 2, // Añade un espacio entre el título y el botón
        }}
      >
        {/* Este es tu "Titulo" */}
        <Typography variant="h3" component="h1">
          QueHorarioElijo
        </Typography>

        {/* Este es tu botón de "Comenzar" */}
        <Button variant="contained" size="large">
          Comenzar
        </Button>
      </Box>
    </>
  );
}

export default App;