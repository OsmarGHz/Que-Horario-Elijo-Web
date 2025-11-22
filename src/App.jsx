// src/App.jsx
import { useState } from 'react';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button'; // Para el logo clicable
import InicioScreen from './screens/InicioScreen.jsx';
import ImportarPDFScreen from './screens/ImportarPDFScreen.jsx';

// 1. Importamos la magia de la animación
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const [screen, setScreen] = useState('inicio');

  // Función para resetear
  const goHome = () => setScreen('inicio');

  return (
    <>
      <div className="fluid-bg"></div>

      <Box sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        flexDirection: 'column',
        position: 'relative' 
      }}>
        
        {/* 2. EL NUEVO "LOGO" MINIMALISTA (Reemplaza a la Navbar) */}
        <Box sx={{ position: 'absolute', top: 24, left: 24, zIndex: 10 }}>
          <Button 
            onClick={goHome} 
            sx={{ 
              textTransform: 'none', 
              color: '#1e3c72',
              fontWeight: 'bold',
              fontSize: '1.2rem',
              letterSpacing: 1,
              '&:hover': { backgroundColor: 'rgba(255,255,255,0.2)' }
            }}
          >
            QueHorarioElijo
          </Button>
        </Box>

        {/* CONTENEDOR PRINCIPAL */}
        <Container maxWidth="md" sx={{ 
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexGrow: 1,
            // Quitamos el padding top exagerado, ya no hay navbar que estorbe
        }}>
          
          {/* 3. SISTEMA DE ANIMACIÓN FLUIDA */}
          {/* AnimatePresence permite animar componentes cuando DESAPARECEN del DOM */}
          <AnimatePresence mode="wait">
            
            {/* Este motion.div es el envoltorio que se "estira" suavemente */}
            <motion.div
              key={screen} // Clave para saber cuándo cambió la pantalla
              
              // Animación de entrada
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              
              // Configuración de la "física" de la animación (resorte suave)
              transition={{ duration: 0.4, ease: "easeInOut" }}
              
              style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
            >
              
              {screen === 'inicio' && (
                <InicioScreen onComenzarClick={() => setScreen('importar')} />
              )}

              {screen === 'importar' && (
                <ImportarPDFScreen onEnviarClick={(file) => console.log(file)} />
              )}
            
            </motion.div>
          </AnimatePresence>

        </Container>
      </Box>
    </>
  );
}

export default App;