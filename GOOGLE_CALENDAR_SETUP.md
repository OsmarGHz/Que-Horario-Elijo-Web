# Configuración de Google Calendar API

Para que la integración con Google Calendar funcione, necesitas obtener credenciales de la API de Google Calendar.

## Pasos para configurar:

### 1. Crear un proyecto en Google Cloud Console

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Asegúrate de que el proyecto esté seleccionado en la parte superior

### 2. Habilitar la API de Google Calendar

1. En el menú lateral, ve a **APIs y servicios** > **Biblioteca**
2. Busca "Google Calendar API"
3. Haz clic en "Google Calendar API" y luego en **Habilitar**

### 3. Crear credenciales OAuth 2.0

1. Ve a **APIs y servicios** > **Credenciales**
2. Haz clic en **Crear credenciales** > **ID de cliente de OAuth**
3. Si es la primera vez, necesitarás configurar la pantalla de consentimiento:
   - Selecciona "Externo" como tipo de usuario
   - Completa la información requerida (nombre de la aplicación, correo electrónico, etc.)
   - En "Ámbitos", agrega los siguientes scopes:
     - `https://www.googleapis.com/auth/calendar` (Administrar calendarios)
     - `https://www.googleapis.com/auth/calendar.events` (Administrar eventos)
   - **Nota importante**: El scope `calendar` permite listar y crear calendarios, mientras que `calendar.events` solo permite gestionar eventos. Ambos son necesarios para la funcionalidad completa.
   - Guarda y continúa
4. Vuelve a **Credenciales** > **Crear credenciales** > **ID de cliente de OAuth**
5. Selecciona "Aplicación web"
6. En "Orígenes de JavaScript autorizados", agrega:
   - `http://localhost:5173`
   - `http://localhost:5174`
7. En "URI de redirección autorizados", agrega:
   - `http://localhost:5173`
   - `http://localhost:5174`
8. Haz clic en **Crear**
9. Copia el **Client ID** que se genera

### 4. Crear una clave de API

1. Ve a **APIs y servicios** > **Credenciales**
2. Haz clic en **Crear credenciales** > **Clave de API**
3. Copia la **API Key** generada
4. (Opcional pero recomendado) Haz clic en "Editar clave de API" y restringe su uso a:
   - Restricción de aplicación: Referentes HTTP
   - Restricción de API: Google Calendar API

### 5. Configurar las credenciales en el proyecto

Abre el archivo `src/hooks/useGoogleCalendar.js` y reemplaza:

```javascript
const CLIENT_ID = 'TU_CLIENT_ID.apps.googleusercontent.com';
const API_KEY = 'TU_API_KEY';
```

Con tus credenciales reales:

```javascript
const CLIENT_ID = '123456789-abc123def456.apps.googleusercontent.com';
const API_KEY = 'AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz';
```

### 6. Reiniciar el servidor de desarrollo

```bash
npm run dev
```

## Solución de problemas

### Error: "redirect_uri_mismatch"
- Verifica que los URIs de redirección en Google Cloud Console coincidan exactamente con el puerto que estás usando
- Si estás usando puerto 5174 en lugar de 5173, agrégalo a los URIs autorizados

### Error: "Access blocked: This app's request is invalid"
- Asegúrate de haber configurado la pantalla de consentimiento OAuth
- Verifica que hayas agregado los scopes correctos (`calendar` y `calendar.events`)

### Error: "API key not valid"
- Verifica que la API Key esté correcta
- Asegúrate de que la API de Google Calendar esté habilitada
- Si restringiste la API Key, verifica que incluya Google Calendar API

### Error: "Insufficient Permission" o "Access Not Granted"
- Verifica que ambos scopes estén agregados en la pantalla de consentimiento:
  - `https://www.googleapis.com/auth/calendar`
  - `https://www.googleapis.com/auth/calendar.events`
- Si ya habías configurado la app antes, revoca el acceso desde tu cuenta de Google y vuelve a autorizar la aplicación

## Optimizaciones implementadas

### Batch Requests
La aplicación usa batch requests para enviar múltiples eventos en una sola petición HTTP, reduciendo significativamente el uso de la cuota de API:
- **Sin batch**: 1000 estudiantes × 15 eventos = 15,000 peticiones/día
- **Con batch**: 1000 estudiantes × 1 batch = 1,000 peticiones/día (reducción del 93%)

### Calendarios dedicados
Los usuarios pueden crear calendarios dedicados para cada semestre (ej: "Horario UCOL 2025-1"), lo que permite:
- Mejor organización de eventos
- Fácil eliminación de horarios completos (borrando el calendario)
- Mantener el calendario principal limpio

## Límites de la API

- **Cuota diaria**: 1,000,000 peticiones/día por proyecto (muy por encima de las necesidades)
- **Peticiones por 100 segundos**: 50,000
- **Batch requests**: Hasta 1,000 operaciones por batch
- Para aplicaciones educativas, puedes solicitar aumentos de cuota sin costo

## Notas de seguridad

⚠️ **IMPORTANTE**: No subas tu archivo `useGoogleCalendar.js` con las credenciales a un repositorio público.

Para producción, considera usar variables de entorno:

1. Crea un archivo `.env` en la raíz del proyecto:
```
VITE_GOOGLE_CLIENT_ID=tu_client_id
VITE_GOOGLE_API_KEY=tu_api_key
```

2. Modifica `useGoogleCalendar.js` para usar:
```javascript
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY;
```

3. Agrega `.env` a tu `.gitignore`
