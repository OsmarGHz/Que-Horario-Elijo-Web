import { useState } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import { AnimatePresence, motion } from 'framer-motion';

// Importamos Pantallas
import InicioScreen from './screens/InicioScreen.jsx';
import ImportarPDFScreen from './screens/ImportarPDFScreen.jsx';
import LoadingScreen from './screens/LoadingScreen.jsx';
import ResultadosScreen from './screens/ResultadosScreen.jsx';
import ConfiguracionScreen from './screens/ConfiguracionScreen.jsx';
import HorariosScreen from './screens/HorariosScreen.jsx';

// Importamos COMPONENTES (¡Ahora sí los usamos!)
import Logo from './components/Logo.jsx';
import GlassCard from './components/GlassCard.jsx';

function App() {
  const [screen, setScreen] = useState('inicio');
  
  // 1. NUEVO ESTADO: Para guardar los datos que lleguen de Python
  const [materias, setMaterias] = useState([]);
  const [nrcsSeleccionados, setNrcsSeleccionados] = useState([]);
  const [combinaciones, setCombinaciones] = useState([]); 

  const goHome = () => {
    setScreen('inicio');
    setMaterias([]);
    setNrcsSeleccionados([]);
    setCombinaciones([]);
  };

  // 2. Función para generar horarios con la configuración
  const generarHorarios = async (config) => {
    setScreen('generando'); // Mostrar pantalla de carga

    try {
      const response = await fetch('http://127.0.0.1:8000/generar-horarios/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nrcs: nrcsSeleccionados,
          config: config
        })
      });

      const result = await response.json();

      if (result.status === 'success') {
        console.log('Combinaciones generadas:', result.data);
        setCombinaciones(result.data);
        
        setTimeout(() => {
          setScreen('horarios');
        }, 500);
      } else {
        alert(result.message || 'No se generaron horarios válidos');
        setScreen('configuracion');
      }
    } catch (error) {
      console.error('Error generando horarios:', error);
      alert('Error al generar horarios. Verifica que el servidor esté corriendo.');
      setScreen('configuracion');
    }
  };

  // 3. Función para manejar la selección de materias
  const handleSiguiente = (nrcs) => {
    setNrcsSeleccionados(nrcs);
    setScreen('configuracion');
  };

  // 4. LÓGICA REAL DE CONEXIÓN
  const procesarPDF = async (file) => {
    if (!file) return;

    setScreen('generando'); // Muestra la pantalla de carga

    // Preparamos el paquete para enviar
    const formData = new FormData();
    formData.append('file', file);

    try {
      // Enviamos el archivo a tu servidor Python
      const response = await fetch('http://127.0.0.1:8000/upload-pdf/', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (result.status === 'success') {
        console.log("Datos recibidos:", result.data);
        setMaterias(result.data); // Guardamos los datos en el estado
        
        // Pequeño delay estético para que se vea la animación de carga
        setTimeout(() => {
          setScreen('resultados');
        }, 500); 
      } else {
        alert("Error del servidor: " + result.message);
        setScreen('inicio');
      }

    } catch (error) {
      console.error("Error de conexión:", error);
      alert("No se pudo conectar con el backend. ¿Está corriendo uvicorn?");
      setScreen('inicio');
    }
  };

  return (
    <>
      <div className="fluid-bg"></div>
      <Logo onClick={() => setScreen('inicio')} />

      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', py: 4 }}>
        <Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'center', px: { xs: 2, sm: 3 } }}> 
          
           <GlassCard sx={{ 
             width: '100%',
             maxWidth: (screen === 'resultados' || screen === 'configuracion' || screen === 'horarios') ? { xs: '95vw', sm: '90vw', md: '1000px' } : { xs: '90vw', sm: '500px' }
           }}>
            
            <AnimatePresence mode="popLayout">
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
                
                {/* 5. PASAMOS LOS DATOS REALES A LA TABLA */}
                {screen === 'resultados' && <ResultadosScreen datos={materias} onSiguienteClick={handleSiguiente} />}
                
                {/* 6. PANTALLA DE CONFIGURACIÓN */}
                {screen === 'configuracion' && <ConfiguracionScreen onGenerarClick={generarHorarios} />}
                
                {/* 7. PANTALLA DE HORARIOS GENERADOS */}
                {screen === 'horarios' && <HorariosScreen combinaciones={combinaciones} />}

              </motion.div>
            </AnimatePresence>

          </GlassCard>

        </Container>
      </Box>
    </>
  );
}

export default App;