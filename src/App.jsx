import { useState, useEffect } from 'react';
import Alert from '@mui/material/Alert';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import { AnimatePresence, motion } from 'framer-motion';

import {
  API_URL,
  MAX_SECCIONES_SELECCIONADAS,
  extraerMensajeError,
  normalizarMateria,
} from './utils/api.js';

// Importamos Pantallas
import InicioScreen from './screens/InicioScreen.jsx';
import ImportarPDFScreen from './screens/ImportarPDFScreen.jsx';
import ImportarJSONScreen from './screens/ImportarJSONScreen.jsx';
import LoadingScreen from './screens/LoadingScreen.jsx';
import ResultadosScreen from './screens/ResultadosScreen.jsx';
import ConfiguracionScreen from './screens/ConfiguracionScreen.jsx';
import HorariosScreen from './screens/HorariosScreen.jsx';
import ErrorScreen from './screens/ErrorScreen.jsx';
import PrivacyPolicyScreen from './screens/PrivacyPolicyScreen.jsx';
import TermsOfServiceScreen from './screens/TermsOfServiceScreen.jsx';
import SharedScheduleScreen from './screens/SharedScheduleScreen.jsx';
import ChangelogScreen from './screens/ChangelogScreen.jsx';

import Logo from './components/Logo.jsx';
import GlassCard from './components/GlassCard.jsx';

function App() {
  const [screen, setScreen] = useState('inicio');
  const [sharedScheduleId, setSharedScheduleId] = useState(null);

  // Detectar si la URL contiene un calendario compartido
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#/shared/')) {
      const id = hash.replace('#/shared/', '');
      setSharedScheduleId(id);
      setScreen('shared');
    }
  }, []);

  // Estados para guardar los datos que lleguen de Python
  const [materias, setMaterias] = useState([]);
  const [nrcsSeleccionados, setNrcsSeleccionados] = useState([]);
  const [combinaciones, setCombinaciones] = useState([]);
  const [horariosJSON, setHorariosJSON] = useState([]); // Para horarios importados desde JSON
  const [error, setError] = useState({ titulo: '', mensaje: '', pantallaAnterior: '' });
  const [filasOmitidas, setFilasOmitidas] = useState(0);
  // Selección de NRCs en ResultadosScreen — se guarda aquí para sobrevivir cambios de pantalla
  const [seleccionadosResultados, setSeleccionadosResultados] = useState(new Set());

  const goHome = () => {
    setScreen('inicio');
    setMaterias([]);
    setNrcsSeleccionados([]);
    setCombinaciones([]);
    setHorariosJSON([]);
    setFilasOmitidas(0);
    setError({ titulo: '', mensaje: '', pantallaAnterior: '' });
    setSeleccionadosResultados(new Set()); // Limpiar selección al volver al inicio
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
        salon: b.salon || ''
      }))
    }));

    setHorariosJSON([combinacionFromJSON]);
    setScreen('horariosJSON');
  };

  // Función para generar horarios con la configuración
  const generarHorarios = async (config) => {
    setScreen('generando'); // Mostrar pantalla de carga

    try {
      const response = await fetch(`${API_URL}/generar-horarios/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          materias: materias, // Enviar todas las materias con sus bloques
          nrcs: nrcsSeleccionados,
          config: config
        })
      });

      const result = await response.json().catch(() => ({}));

      if (response.ok && result.status === 'success') {
        setCombinaciones(result.data);

        setTimeout(() => {
          setScreen('horarios');
        }, 500);
      } else {
        setError({
          titulo: 'No se generaron horarios',
          mensaje: extraerMensajeError(
            result,
            'No se encontraron combinaciones válidas con las restricciones dadas. Intenta ajustar los filtros o seleccionar más materias.'
          ),
          pantallaAnterior: 'configuracion'
        });
        setTimeout(() => {
          setScreen('error');
        }, 500);
      }
    } catch (error) {
      console.error('Error generando horarios:', error);
      setError({
        titulo: 'Error de conexión',
        mensaje: 'No se pudo conectar con el servidor. Por favor, intenta nuevamente en unos momentos.',
        pantallaAnterior: 'configuracion'
      });
      setTimeout(() => {
        setScreen('error');
      }, 500);
    }
  };

  // Función para manejar la selección de materias
  const handleSiguiente = (nrcs) => {
    if (nrcs.length > MAX_SECCIONES_SELECCIONADAS) {
      setError({
        titulo: 'Demasiadas secciones seleccionadas',
        mensaje: `Selecciona como máximo ${MAX_SECCIONES_SELECCIONADAS} secciones para evitar búsquedas demasiado largas.`,
        pantallaAnterior: 'resultados'
      });
      setScreen('error');
      return;
    }
    setNrcsSeleccionados(nrcs);
    setScreen('configuracion');
  };

  // Carga el catálogo ficticio de ejemplo desde el backend
  const cargarEjemplo = async () => {
    setScreen('generando');
    try {
      const response = await fetch(`${API_URL}/example`);
      const result = await response.json().catch(() => ({}));

      if (response.ok && result.status === 'success' && Array.isArray(result.data)) {
        setMaterias(result.data);
        setFilasOmitidas(0);
        setSeleccionadosResultados(new Set());
        setTimeout(() => {
          setScreen('resultados');
        }, 500);
      } else {
        setError({
          titulo: 'No se pudo cargar el ejemplo',
          mensaje: extraerMensajeError(result, 'No se pudo obtener el catálogo de ejemplo desde el servidor.'),
          pantallaAnterior: 'inicio'
        });
        setScreen('error');
      }
    } catch (error) {
      console.error('Error cargando ejemplo:', error);
      setError({
        titulo: 'Error de conexión',
        mensaje: 'No se pudo conectar con el servidor. Por favor, intenta nuevamente en unos momentos.',
        pantallaAnterior: 'inicio'
      });
      setScreen('error');
    }
  };

  // Logica de la conexión con el servidor de Python
  const procesarPDF = async (file) => {
    if (!file) return;

    setScreen('generando'); // Muestra la pantalla de carga

    // Preparamos el paquete para enviar
    const formData = new FormData();
    formData.append('file', file);

    try {
      // Enviamos el archivo al servidor de Python
      const response = await fetch(`${API_URL}/upload-pdf/`, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json().catch(() => ({}));

      if (response.ok && result.status === 'success') {
        setMaterias(result.data);
        setFilasOmitidas(result.omitidas || 0);
        setSeleccionadosResultados(new Set());

        // Pequeño delay estético para que se vea la animación de carga
        setTimeout(() => {
          setScreen('resultados');
        }, 500);
      } else {
        setError({
          titulo: 'Error al procesar PDF',
          mensaje: extraerMensajeError(
            result,
            'No se pudieron extraer las materias del archivo PDF. Verifica que el archivo tenga el formato correcto de programación académica.'
          ),
          pantallaAnterior: 'importar'
        });
        setTimeout(() => {
          setScreen('error');
        }, 500);
      }

    } catch (error) {
      console.error("Error de conexión:", error);
      setError({
        titulo: 'Error de conexión',
        mensaje: 'No se pudo conectar con el servidor. Por favor, intenta nuevamente en unos momentos.',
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
            maxWidth: (screen === 'resultados' || screen === 'horarios' || screen === 'horariosJSON' || screen === 'shared') ? { xs: '95vw', sm: '90vw', md: '90vw' } : { xs: '90vw', sm: '500px', md: '550px' }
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
                    onProbarEjemploClick={cargarEjemplo}
                    onImportarJSONClick={() => setScreen('importarJSON')}
                    onPrivacyClick={() => setScreen('privacy')}
                    onTermsClick={() => setScreen('terms')}
                    onChangelogClick={() => setScreen('changelog')}
                  />
                )}
                {screen === 'importar' && <ImportarPDFScreen onEnviarClick={procesarPDF} />}
                {screen === 'importarJSON' && <ImportarJSONScreen onCargarHorarios={handleCargarHorariosJSON} />}
                {screen === 'generando' && <LoadingScreen />}

                {/* 5. PASAMOS LOS DATOS REALES A LA TABLA */}
                {screen === 'resultados' && (
                  <>
                    {filasOmitidas > 0 && (
                      <Alert severity="warning" sx={{ m: { xs: 2, sm: 3 }, mb: 0 }}>
                        {filasOmitidas === 1
                          ? 'Una fila del PDF no se pudo leer y se omitió.'
                          : `${filasOmitidas} filas del PDF no se pudieron leer y se omitieron.`}{' '}
                        Revisa que no falte ninguna materia.
                      </Alert>
                    )}
                    <ResultadosScreen
                      datos={materias}
                      seleccionados={seleccionadosResultados}
                      onSeleccionChange={setSeleccionadosResultados}
                      onSiguienteClick={handleSiguiente}
                      onVolverAtras={() => setScreen('importar')}
                      onVolverInicio={goHome}
                    />
                  </>
                )}

                {/* 6. PANTALLA DE CONFIGURACIÓN */}
                {screen === 'configuracion' && (
                  <ConfiguracionScreen
                    onGenerarClick={generarHorarios}
                    totalMateriasSeleccionadas={
                      // Contar materias únicas (no NRCs), igual que el backend
                      new Set(
                        materias
                          .filter(m => nrcsSeleccionados.includes(m.nrc))
                          .map(m => normalizarMateria(m.materia))
                      ).size
                    }
                    onVolverAtras={() => setScreen('resultados')}
                    onVolverInicio={goHome}
                  />
                )}

                {/* 7. PANTALLA DE HORARIOS GENERADOS */}
                {screen === 'horarios' && (
                  <HorariosScreen
                    combinaciones={combinaciones}
                    onVolverAtras={() => setScreen('resultados')}
                    onVolverInicio={goHome}
                  />
                )}

                {/* 8. PANTALLA DE HORARIOS IMPORTADOS DESDE JSON */}
                {screen === 'horariosJSON' && (
                  <HorariosScreen
                    combinaciones={horariosJSON}
                    onVolverInicio={goHome}
                  />
                )}

                {/* 9. PANTALLA DE ERROR */}
                {screen === 'error' && (
                  <ErrorScreen
                    titulo={error.titulo}
                    mensaje={error.mensaje}
                    onVolverInicio={goHome}
                    onVolverAtras={error.pantallaAnterior ? volverAtras : null}
                  />
                )}

                {/* 10. PÁGINAS LEGALES */}
                {screen === 'privacy' && <PrivacyPolicyScreen onVolverInicio={goHome} />}
                {screen === 'terms' && <TermsOfServiceScreen onVolverInicio={goHome} />}
                {screen === 'changelog' && <ChangelogScreen onVolverInicio={goHome} />}

                {/* 11. CALENDARIO COMPARTIDO */}
                {screen === 'shared' && <SharedScheduleScreen shareId={sharedScheduleId} onGoHome={goHome} />}

              </motion.div>
            </AnimatePresence>

          </GlassCard>

        </Container>
      </Box>
    </>
  );
}

export default App;