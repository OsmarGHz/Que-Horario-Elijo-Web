// src/App.jsx
import { useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';

// --- (Importaríamos nuestras pantallas aquí) ---
import InicioScreen from './screens/InicioScreen.jsx';
import ImportarPDFScreen from './screens/ImportarPDFScreen';

function App() {
  const [screen, setScreen] = useState('inicio');

  return (
    <>
      {/* 1. EL FONDO ANIMADO (Vive fuera del flujo normal) */}
      <div className="rotating-bg"></div>

      {/* 2. EL CONTENIDO DE LA APP */}
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        
        {/* Navbar con efecto "Glassmorphism" (Vidrio) */}
        <AppBar 
          position="static" 
          sx={{ 
            background: 'rgba(255, 255, 255, 0.4)', // Blanco semi-transparente
            backdropFilter: 'blur(10px)',           // El efecto de borrosidad detrás
            boxShadow: 'none',                      // Quitamos la sombra negra dura
            borderBottom: '1px solid rgba(255, 255, 255, 0.3)' // Borde sutil
          }}
        >
          <Toolbar>
            {/* Cambié el color del texto a un azul oscuro para que contraste mejor */}
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1e3c72' }}>
              QueHorarioElijo
            </Typography>
          </Toolbar>
        </AppBar>

        <Container maxWidth="md" sx={{ mt: 4, flexGrow: 1 }}>
          {screen === 'inicio' && (
            <InicioScreen onComenzarClick={() => setScreen('importar')} />
          )}

          {screen === 'importar' && (
            <ImportarPDFScreen onEnviarClick={(file) => console.log(file)} />
          )}
        </Container>
      </Box>
    </>
  );
}

export default App;