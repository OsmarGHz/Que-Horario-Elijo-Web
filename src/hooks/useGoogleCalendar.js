import { useState, useEffect, useCallback } from 'react';

// Configuración de la API de Google Calendar
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY;
const SCOPES = 'https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events';

console.log('🔑 CLIENT_ID:', CLIENT_ID ? 'Cargado ✓' : '❌ NO CARGADO');
console.log('🔑 API_KEY:', API_KEY ? 'Cargado ✓' : '❌ NO CARGADO');

// Variables globales para el token client
let tokenClient = null;
let gapiInited = false;
let gisInited = false;

export const useGoogleCalendar = () => {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [accessToken, setAccessToken] = useState(null);

  // Inicializar GAPI (Google API Client)
  const gapiLoaded = useCallback(() => {
    window.gapi.load('client', async () => {
      await window.gapi.client.init({
        apiKey: API_KEY,
        discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest'],
      });
      gapiInited = true;
      console.log('✅ GAPI inicializado');
      maybeEnableButtons();
    });
  }, []);

  // Inicializar GIS (Google Identity Services)
  const gisLoaded = useCallback(() => {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      callback: (response) => {
        if (response.error) {
          console.error('❌ Error en la autenticación:', response);
          setError(`Error: ${response.error}`);
          setIsSignedIn(false);
          return;
        }
        console.log('✅ Token recibido correctamente');
        console.log('🎉 ¡Autenticación completada exitosamente!');
        setAccessToken(response.access_token);
        setIsSignedIn(true);
        setError(null);
      },
    });
    gisInited = true;
    console.log('✅ GIS inicializado');
    maybeEnableButtons();
  }, []);

  const maybeEnableButtons = () => {
    if (gapiInited && gisInited) {
      setIsLoading(false);
      console.log('✅ Todo listo para autenticar');
    }
  };

  useEffect(() => {
    // Cargar los scripts de Google
    const loadGoogleScripts = () => {
      // Cargar GAPI
      const gapiScript = document.createElement('script');
      gapiScript.src = 'https://apis.google.com/js/api.js';
      gapiScript.async = true;
      gapiScript.defer = true;
      gapiScript.onload = gapiLoaded;
      document.head.appendChild(gapiScript);

      // Cargar GIS
      const gisScript = document.createElement('script');
      gisScript.src = 'https://accounts.google.com/gsi/client';
      gisScript.async = true;
      gisScript.defer = true;
      gisScript.onload = gisLoaded;
      document.head.appendChild(gisScript);
    };

    loadGoogleScripts();
  }, [gapiLoaded, gisLoaded]);

  const signIn = useCallback(() => {
    if (!tokenClient) {
      setError('El cliente de autenticación no está inicializado');
      return;
    }

    console.log('🔐 Solicitando token de acceso...');
    
    // Si ya hay un token, lo revocamos primero para forzar nueva autenticación
    if (accessToken) {
      window.google.accounts.oauth2.revoke(accessToken, () => {
        console.log('Token anterior revocado');
      });
    }

    // Solicitar nuevo token
    tokenClient.requestAccessToken({ prompt: 'consent' });
  }, [accessToken]);

  const signOut = useCallback(() => {
    if (accessToken) {
      window.google.accounts.oauth2.revoke(accessToken, () => {
        console.log('✅ Sesión cerrada');
      });
      setAccessToken(null);
    }
    setIsSignedIn(false);
  }, [accessToken]);

  const obtenerCalendarios = useCallback(async () => {
    if (!accessToken) {
      throw new Error('No hay sesión iniciada');
    }

    try {
      // Establecer el token de acceso en el cliente
      window.gapi.client.setToken({ access_token: accessToken });
      
      const response = await window.gapi.client.calendar.calendarList.list();
      return response.result.items || [];
    } catch (err) {
      console.error('❌ Error al obtener calendarios:', err);
      setError('Error al obtener la lista de calendarios');
      throw err;
    }
  }, [accessToken]);

  const crearCalendario = useCallback(async (nombre, descripcion = '') => {
    if (!accessToken) {
      throw new Error('No hay sesión iniciada');
    }

    try {
      // Establecer el token de acceso en el cliente
      window.gapi.client.setToken({ access_token: accessToken });
      
      const calendar = {
        summary: nombre,
        description: descripcion,
        timeZone: 'America/Mexico_City'
      };

      const response = await window.gapi.client.calendar.calendars.insert({
        resource: calendar
      });

      return response.result;
    } catch (err) {
      console.error('❌ Error al crear calendario:', err);
      setError('Error al crear el calendario');
      throw err;
    }
  }, [accessToken]);

  const enviarHorarioCompleto = useCallback(async (materias, fechaInicio, fechaFin, calendarId = 'primary') => {
    if (!accessToken) {
      throw new Error('Debes iniciar sesión primero');
    }

    try {
      // Establecer el token de acceso en el cliente
      window.gapi.client.setToken({ access_token: accessToken });
      
      // Usar batch request para múltiples eventos
      const batch = window.gapi.client.newBatch();
      
      // Mapeo de días a números (0=Domingo, 1=Lunes, ..., 6=Sábado)
      const diasNumero = {
        'D': 0,  // Domingo
        'L': 1,  // Lunes
        'A': 2,  // mArtes
        'M': 3,  // Miércoles
        'J': 4,  // Jueves
        'V': 5,  // Viernes
        'S': 6   // Sábado
      };
      
      // Convertir día de semana a formato RRULE
      const diasRRULE = {
        'D': 'SU',
        'L': 'MO',
        'A': 'TU',  // mArtes
        'M': 'WE',  // Miércoles
        'J': 'TH',
        'V': 'FR',
        'S': 'SA'
      };

      // Función para calcular la primera ocurrencia de un día de la semana
      const calcularPrimeraOcurrencia = (fechaInicio, diaSemana) => {
        const fecha = new Date(fechaInicio + 'T00:00:00');
        const diaObjetivo = diasNumero[diaSemana];
        const diaActual = fecha.getDay();
        
        // Calcular cuántos días hay que avanzar
        let diasDiferencia = diaObjetivo - diaActual;
        if (diasDiferencia < 0) {
          diasDiferencia += 7; // Si ya pasó, ir a la próxima semana
        }
        
        fecha.setDate(fecha.getDate() + diasDiferencia);
        
        // Formatear como YYYY-MM-DD
        const año = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, '0');
        const dia = String(fecha.getDate()).padStart(2, '0');
        return `${año}-${mes}-${dia}`;
      };

      materias.forEach((materia) => {
        materia.bloques.forEach((bloque) => {
          const diaRRULE = diasRRULE[bloque.dia];
          const fechaPrimerEvento = calcularPrimeraOcurrencia(fechaInicio, bloque.dia);
          
          const event = {
            summary: materia.materia,
            location: bloque.salon,
            description: `Profesor: ${materia.profesor}\nNRC: ${materia.nrc}`,
            start: {
              dateTime: `${fechaPrimerEvento}T${bloque.inicio}:00`,
              timeZone: 'America/Mexico_City',
            },
            end: {
              dateTime: `${fechaPrimerEvento}T${bloque.fin}:00`,
              timeZone: 'America/Mexico_City',
            },
            recurrence: [
              `RRULE:FREQ=WEEKLY;BYDAY=${diaRRULE};UNTIL=${fechaFin.replace(/-/g, '')}T235959Z`
            ],
            reminders: {
              useDefault: false,
              overrides: [
                { method: 'popup', minutes: 15 },
              ],
            },
          };

          // Agregar al batch
          batch.add(
            window.gapi.client.calendar.events.insert({
              calendarId: calendarId,
              resource: event,
            })
          );
        });
      });

      // Ejecutar todas las peticiones en un solo batch
      const response = await batch;
      return response;
      
    } catch (err) {
      console.error('❌ Error al enviar horario completo:', err);
      setError('Error al crear eventos en Google Calendar');
      throw err;
    }
  }, [accessToken]);

  return {
    isSignedIn,
    isLoading,
    error,
    signIn,
    signOut,
    enviarHorarioCompleto,
    obtenerCalendarios,
    crearCalendario,
  };
};
