import { useState } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import { AnimatePresence, motion } from 'framer-motion';

// Importamos Pantallas
import InicioScreen from './screens/InicioScreen.jsx';
import ImportarPDFScreen from './screens/ImportarPDFScreen.jsx';
import ImportarJSONScreen from './screens/ImportarJSONScreen.jsx';
import LoadingScreen from './screens/LoadingScreen.jsx';
import ResultadosScreen from './screens/ResultadosScreen.jsx';
import ConfiguracionScreen from './screens/ConfiguracionScreen.jsx';
import HorariosScreen from './screens/HorariosScreen.jsx';
import ErrorScreen from './screens/ErrorScreen.jsx';

// Importamos COMPONENTES (¡Ahora sí los usamos!)
import Logo from './components/Logo.jsx';
import GlassCard from './components/GlassCard.jsx';

// Importar utilidades JavaScript para procesamiento local
import { procesarPDF as procesarPDFLocal } from './utils/pdfProcessor.js';
import { generarCombinaciones, calcularEstadisticas } from './utils/scheduleGenerator.js';

function App() {
  const [screen, setScreen] = useState('inicio');
  
  // 1. NUEVO ESTADO: Para guardar los datos que lleguen de Python
  const [materias, setMaterias] = useState([]);
  const [nrcsSeleccionados, setNrcsSeleccionados] = useState([]);
  const [combinaciones, setCombinaciones] = useState([]);
  const [horariosJSON, setHorariosJSON] = useState([]); // Para horarios importados desde JSON
  const [error, setError] = useState({ titulo: '', mensaje: '', pantallaAnterior: '' }); 

  const goHome = () => {
    setScreen('inicio');
    setMaterias([]);
    setNrcsSeleccionados([]);
    setCombinaciones([]);
    setHorariosJSON([]);
    setError({ titulo: '', mensaje: '', pantallaAnterior: '' });
  };

  const volverAtras = () => {
    if (error.pantallaAnterior) {
      setScreen(error.pantallaAnterior);
      setError({ titulo: '', mensaje: '', pantallaAnterior: '' });
    } else {
      goHome();
    }
  };

  // Función para manejar horarios importados desde JSON
  const handleCargarHorariosJSON = (materias) => {
    // Convertir las materias del formato JSON al formato de combinación
    const combinacionFromJSON = materias.map(materia => ({
      nrc: materia.nrc,
      materia: materia.nombre,
      profesor: materia.profesor,
      horario: '', // No necesario para visualización
      bloques: materia.bloques.map(b => ({
        dia: b.dia,
        inicio: b.horaInicio,
        fin: b.horaFin,
        salon: b.salon
      }))
    }));

    setHorariosJSON([combinacionFromJSON]);
    setScreen('horariosJSON');
  };

  // 2. Función para generar horarios con la configuración (JAVASCRIPT LOCAL)
  const generarHorarios = async (config) => {
    setScreen('generando'); // Mostrar pantalla de carga

    try {
      // Filtrar solo las materias seleccionadas por NRC
      const materiasSeleccionadas = materias
        .filter(m => nrcsSeleccionados.includes(m.nrc))
        .map(m => ({
          nrc: m.nrc,
          materia: m.materia,
          profesor: m.profesor,
          bloques: m._bloques || [] // Usar los bloques guardados internamente
        }));

      console.log('Materias seleccionadas para generar combinaciones:', materiasSeleccionadas);

      // Generar combinaciones localmente
      const combinacionesGeneradas = generarCombinaciones(materiasSeleccionadas, config);

      if (combinacionesGeneradas.length > 0) {
        console.log('Combinaciones generadas:', combinacionesGeneradas);
        
        // Calcular estadísticas para cada combinación
        const combinacionesConStats = combinacionesGeneradas.map(combo => ({
          ...combo,
          estadisticas: calcularEstadisticas(combo.materias)
        }));
        
        setCombinaciones(combinacionesConStats);
        
        setTimeout(() => {
          setScreen('horarios');
        }, 500);
      } else {
        // Mostrar pantalla de error cuando no hay combinaciones
        setError({
          titulo: 'No se generaron horarios',
          mensaje: 'No se encontraron combinaciones válidas con las restricciones dadas. Intenta ajustar los filtros o seleccionar más materias.',
          pantallaAnterior: 'configuracion'
        });
        setTimeout(() => {
          setScreen('error');
        }, 500);
      }
    } catch (error) {
      console.error('Error generando horarios:', error);
      setError({
        titulo: 'Error al generar horarios',
        mensaje: error.message || 'Ocurrió un error al procesar las combinaciones de horarios.',
        pantallaAnterior: 'configuracion'
      });
      setTimeout(() => {
        setScreen('error');
      }, 500);
    }
  };

  // 3. Función para manejar la selección de materias
  const handleSiguiente = (nrcs) => {
    setNrcsSeleccionados(nrcs);
    setScreen('configuracion');
  };

  // 4. LÓGICA LOCAL (sin backend) - Procesamiento de PDF con JavaScript
  const procesarPDF = async (file) => {
    if (!file) return;

    setScreen('generando'); // Muestra la pantalla de carga

    try {
      // Procesar el PDF localmente en el navegador
      const materiasExtraidas = await procesarPDFLocal(file);
      
      console.log("Materias extraídas:", materiasExtraidas);
      
      // Formatear las materias al formato esperado por ResultadosScreen
      const materiasFormateadas = materiasExtraidas.map(materia => ({
        nrc: materia.nrc,
        materia: materia.materia,
        profesor: materia.profesor,
        horario: materia.bloques.map(b => 
          `${b.dia} ${b.inicio}-${b.fin} | ${b.salon}`
        ).join('\n'),
        // Datos privados para generar combinaciones
        _bloques: materia.bloques
      }));
      
      setMaterias(materiasFormateadas);
      
      // Pequeño delay estético
      setTimeout(() => {
        setScreen('resultados');
      }, 500);
      
    } catch (error) {
      console.error("Error al procesar PDF:", error);
      setError({
        titulo: 'Error al procesar PDF',
        mensaje: error.message || 'No se pudieron extraer las materias del archivo PDF. Verifica que el archivo tenga el formato correcto de programación académica.',
        pantallaAnterior: 'importar'
      });
      setTimeout(() => {
        setScreen('error');
      }, 500);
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
             maxWidth: (screen === 'resultados' || screen === 'configuracion' || screen === 'horarios' || screen === 'horariosJSON') ? { xs: '95vw', sm: '90vw', md: '1000px' } : { xs: '90vw', sm: '500px' }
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
                
                {screen === 'inicio' && (
                  <InicioScreen 
                    onComenzarClick={() => setScreen('importar')}
                    onImportarJSONClick={() => setScreen('importarJSON')}
                  />
                )}
                {screen === 'importar' && <ImportarPDFScreen onEnviarClick={procesarPDF} />}
                {screen === 'importarJSON' && <ImportarJSONScreen onCargarHorarios={handleCargarHorariosJSON} />}
                {screen === 'generando' && <LoadingScreen />}
                
                {/* 5. PASAMOS LOS DATOS REALES A LA TABLA */}
                {screen === 'resultados' && <ResultadosScreen datos={materias} onSiguienteClick={handleSiguiente} />}
                
                {/* 6. PANTALLA DE CONFIGURACIÓN */}
                {screen === 'configuracion' && <ConfiguracionScreen onGenerarClick={generarHorarios} />}
                
                {/* 7. PANTALLA DE HORARIOS GENERADOS */}
                {screen === 'horarios' && <HorariosScreen combinaciones={combinaciones} />}
                
                {/* 8. PANTALLA DE HORARIOS IMPORTADOS DESDE JSON */}
                {screen === 'horariosJSON' && <HorariosScreen combinaciones={horariosJSON} />}
                
                {/* 9. PANTALLA DE ERROR */}
                {screen === 'error' && (
                  <ErrorScreen 
                    titulo={error.titulo}
                    mensaje={error.mensaje}
                    onVolverInicio={goHome}
                    onVolverAtras={error.pantallaAnterior ? volverAtras : null}
                  />
                )}

              </motion.div>
            </AnimatePresence>

          </GlassCard>

        </Container>
      </Box>
    </>
  );
}

export default App;