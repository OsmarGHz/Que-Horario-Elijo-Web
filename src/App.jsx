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

      {/* Logo */}
      <Box sx={{ position: 'absolute', top: 24, left: 40, zIndex: 10 }}>
        <Button 
          onClick={goHome} 
          sx={{ 
            textTransform: 'none', color: '#1e3c72', fontWeight: 'bold', fontSize: '2rem', letterSpacing: 2,
            '&:hover': { backgroundColor: 'rgba(255,255,255,0.2)' }
          }}
        >
          QHE
        </Button>
      </Box>

      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <Container maxWidth="md" sx={{ display: 'flex', justifyContent: 'center' }}>
          
          <Paper
            component={motion.div}
            layout // Mantiene la magia del auto-resize
            elevation={0}
            sx={{
              position: 'relative',
              overflow: 'hidden', 
              width: '100%',
              maxWidth: '600px', 
              borderRadius: 5,   
              backgroundColor: 'rgba(255, 255, 255, 0.65)', 
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.9)',
              boxShadow: '0 20px 50px -12px rgba(0, 0, 0, 0.1)',
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            
            {/* --- CAMBIO AQUÍ: Usamos popLayout y QUITAMOS el Box de padding --- */}
            <AnimatePresence mode="popLayout">
              <motion.div
                key={screen}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }} // Un poco más lento para apreciar el efecto
                style={{ width: '100%' }} // Asegura que ocupe todo el ancho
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