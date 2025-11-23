import { useState } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import InicioScreen from './screens/InicioScreen.jsx';
import ImportarPDFScreen from './screens/ImportarPDFScreen.jsx';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const [screen, setScreen] = useState('inicio');
  const goHome = () => setScreen('inicio');

  return (
    <>
      <div className="fluid-bg"></div>

      <Box sx={{ position: 'absolute', top: 24, left: 24, zIndex: 10 }}>
        <Button 
          onClick={goHome} 
          sx={{ 
            textTransform: 'none', color: '#1e3c72', fontWeight: 'bold', fontSize: '1.2rem', letterSpacing: 1,
            '&:hover': { backgroundColor: 'rgba(255,255,255,0.2)' }
          }}
        >
          QueHorarioElijo
        </Button>
      </Box>

      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <Container maxWidth="md" sx={{ display: 'flex', justifyContent: 'center' }}>
          
          <Paper
            component={motion.div}
            layout // 1. La tarjeta anima su tamaño
            elevation={0}
            sx={{
              position: 'relative',
              overflow: 'hidden', 
              width: '100%',
              maxWidth: '600px', 
              minHeight: '200px',
              borderRadius: 5,   
              backgroundColor: 'rgba(255, 255, 255, 0.65)', 
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.9)',
              boxShadow: '0 20px 50px -12px rgba(0, 0, 0, 0.1)',
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            
            {/* 2. Usamos popLayout para que la tarjeta calcule el nuevo tamaño INMEDIATAMENTE */}
            <AnimatePresence mode="popLayout">
              <motion.div
                key={screen}
                
                // 3. ¡IMPORTANTE! 'layout' aquí evita que el texto se aplaste/estire
                layout 
                
                initial={{ opacity: 0 }}
                animate={{ 
                  opacity: 1, 
                  transition: { 
                    duration: 0.3, 
                    delay: 0.15 // Esperamos un poco a que la tarjeta se acomode
                  } 
                }}
                exit={{ 
                  opacity: 0, 
                  transition: { duration: 0.15 } // Se va rápido
                }}
                
                style={{ width: '100%' }}
              >
                
                {screen === 'inicio' && (
                  <InicioScreen onComenzarClick={() => setScreen('importar')} />
                )}

                {screen === 'importar' && (
                  <ImportarPDFScreen onEnviarClick={(file) => console.log(file)} />
                )}

              </motion.div>
            </AnimatePresence>

          </Paper>
        </Container>
      </Box>
    </>
  );
}

export default App;