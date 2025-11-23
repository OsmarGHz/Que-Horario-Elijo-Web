import { useState } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import { AnimatePresence, motion } from 'framer-motion';

// Importamos Pantallas
import InicioScreen from './screens/InicioScreen.jsx';
import ImportarPDFScreen from './screens/ImportarPDFScreen.jsx';
import LoadingScreen from './screens/LoadingScreen.jsx';
import ResultadosScreen from './screens/ResultadosScreen.jsx';

// Importamos COMPONENTES (¡Ahora sí los usamos!)
import Logo from './components/Logo.jsx';
import GlassCard from './components/GlassCard.jsx';

function App() {
  const [screen, setScreen] = useState('inicio');
  
  const procesarPDF = (file) => {
    setScreen('generando');
    setTimeout(() => {
      setScreen('resultados');
    }, 3000);
  };

  return (
    <>
      <div className="fluid-bg"></div>
      <Logo onClick={() => setScreen('inicio')} />

      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'center' }}> 
          
          {/* AQUI ESTÁ EL ARREGLO: */}
          <GlassCard 
            sx={{
              // Recuperamos la lógica: 800px solo si hay tabla, si no, 500px (más estético)
              maxWidth: screen === 'resultados' ? '800px' : '500px'
            }}
          >
            
            <AnimatePresence mode="popLayout">
              {/* ... mismo motion.div de antes ... */}
              <motion.div
                key={screen}
                layout 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.3, delay: 0.15 } }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                style={{ width: '100%' }}
              >
                {screen === 'inicio' && <InicioScreen onComenzarClick={() => setScreen('importar')} />}
                {screen === 'importar' && <ImportarPDFScreen onEnviarClick={procesarPDF} />}
                {screen === 'generando' && <LoadingScreen />}
                {screen === 'resultados' && <ResultadosScreen />}
              </motion.div>
            </AnimatePresence>

          </GlassCard>

        </Container>
      </Box>
    </>
  );
}

export default App;