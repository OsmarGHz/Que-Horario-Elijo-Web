# Guía de Instalación y Prueba - ¿Qué Horario Elijo?

## 📋 Requisitos Previos

### Software necesario:
- **Node.js** (versión 16 o superior) - [Descargar aquí](https://nodejs.org/)
- **Python** (versión 3.8 o superior) - [Descargar aquí](https://www.python.org/downloads/)
- **Git** (opcional, para clonar el repositorio) - [Descargar aquí](https://git-scm.com/)

---

## 🚀 Instalación

### 1. Clonar o descargar el proyecto

```bash
git clone https://github.com/OsmarGHz/Que-Horario-Elijo-Web.git
cd Que-Horario-Elijo-Web
```

O descarga el ZIP desde GitHub y extráelo.

---

### 2. Configurar el Frontend (React)

```bash
# Instalar dependencias de Node.js
npm install
```

**Dependencias principales que se instalarán:**
- React + Vite
- Material-UI (@mui/material)
- Framer Motion (animaciones)
- ExcelJS (exportar horarios a Excel)

---

### 3. Configurar el Backend (Python/FastAPI)

```bash
# Navegar a la carpeta backend
cd backend

# Instalar dependencias de Python
pip install fastapi uvicorn pandas pymupdf python-multipart

# O usar requirements.txt si existe:
pip install -r requirements.txt
```

**Dependencias principales:**
- `fastapi` - Framework web
- `uvicorn` - Servidor ASGI
- `pandas` - Procesamiento de datos
- `pymupdf` - Extracción de texto de PDFs
- `python-multipart` - Para subir archivos

---

### 4. Configurar Google Calendar API (Opcional)

Si quieres usar la integración con Google Calendar, sigue estos pasos:

1. **Crear proyecto en Google Cloud Console**
   - Ve a [Google Cloud Console](https://console.cloud.google.com/)
   - Crea un nuevo proyecto

2. **Habilitar Google Calendar API**
   - En "APIs y servicios" > "Biblioteca"
   - Busca "Google Calendar API" y habilítala

3. **Crear credenciales OAuth 2.0**
   - Ve a "APIs y servicios" > "Credenciales"
   - Crea un "ID de cliente de OAuth"
   - Tipo: Aplicación web
   - URIs autorizados: `http://localhost:5173` y `http://localhost:5174`

4. **Crear API Key**
   - En "Credenciales" > "Crear credenciales" > "Clave de API"
   - Copia la clave generada

5. **Configurar en el proyecto**
   
   Crea un archivo `.env` en la raíz del proyecto:
   ```env
   VITE_GOOGLE_CLIENT_ID=tu_client_id_aqui.apps.googleusercontent.com
   VITE_GOOGLE_API_KEY=tu_api_key_aqui
   ```

   **⚠️ IMPORTANTE:** Agrega `.env` a tu `.gitignore` para no subir las credenciales a GitHub.

> 📖 Ver `GOOGLE_CALENDAR_SETUP.md` para instrucciones detalladas.

---

## ▶️ Ejecutar la Aplicación

### 1. Iniciar el Backend

```bash
# Desde la carpeta backend/
cd backend
python -m uvicorn app:app --reload
```

El backend estará disponible en: **http://127.0.0.1:8000**

### 2. Iniciar el Frontend

```bash
# Desde la raíz del proyecto
npm run dev
```

El frontend estará disponible en: **http://localhost:5173**

---

## 🧪 Probar la Aplicación

### Flujo básico:

1. **Abrir en el navegador:** http://localhost:5173

2. **Generar Nuevo Horario:**
   - Click en "Generar Nuevo Horario"
   - Sube un PDF con la programación académica de tu universidad
   - Selecciona las materias que te interesan
   - Configura restricciones (opcional):
     - Cantidad mínima/máxima de materias
     - Horas máximas de estancia
     - Restricciones de días/horarios
   - Click en "Generar Horarios"

3. **Visualizar y exportar:**
   - Navega entre las diferentes combinaciones generadas
   - Exporta a Excel o JSON
   - Envía a Google Calendar (si configuraste la API)

4. **Importar Horarios JSON (alternativo):**
   - Click en "Importar Horarios (JSON)"
   - Selecciona archivos JSON previamente exportados
   - Visualiza los horarios guardados

---

## 📁 Estructura del Proyecto

```
Que-Horario-Elijo-Web/
├── backend/
│   ├── app.py                 # Servidor FastAPI
│   ├── extraer_pdf.py         # Extracción de datos del PDF
│   └── generar_horarios.py    # Lógica de combinaciones
├── src/
│   ├── App.jsx                # Componente principal
│   ├── main.jsx               # Punto de entrada
│   ├── index.css              # Estilos globales
│   ├── components/            # Componentes reutilizables
│   ├── hooks/                 # Custom hooks (Google Calendar)
│   └── screens/               # Pantallas de la app
├── public/                    # Archivos estáticos
├── .env                       # Variables de entorno (crear)
├── package.json               # Dependencias de Node.js
└── vite.config.js             # Configuración de Vite
```

---

## 🐛 Solución de Problemas Comunes

### Error: "Cannot connect to backend"
- Verifica que el backend esté corriendo en `http://127.0.0.1:8000`
- Revisa que no haya otro proceso usando el puerto 8000

### Error: "No se encontraron materias"
- Asegúrate de que el PDF tenga el formato correcto
- Revisa la consola del backend para ver los logs de extracción

### Error con Google Calendar
- Verifica que las credenciales estén correctamente configuradas en `.env`
- Revisa que los URIs de redirección coincidan exactamente con el puerto usado
- Ver `GOOGLE_CALENDAR_SETUP.md` para más detalles

### Puerto ocupado
Si el puerto 5173 está ocupado:
```bash
# El puerto se asigna automáticamente al siguiente disponible (5174, 5175, etc.)
npm run dev
```

Recuerda actualizar los URIs autorizados en Google Cloud Console si usas otro puerto.

---

## 📦 Construcción para Producción

```bash
# Frontend
npm run build

# El build se generará en la carpeta dist/
```

Para el backend en producción, considera usar:
- **Gunicorn** con workers de Uvicorn
- **Docker** para containerización
- Variables de entorno para configuración sensible

---

## 📝 Notas Importantes

- **PDFs soportados:** Debe ser la programación académica oficial de tu universidad
- **Formato de horarios:** El sistema espera patrones específicos (NRC, materia, días, horas)
- **Restricciones:** Todas las restricciones son opcionales, el sistema funciona sin ellas
- **Límites de API:** Google Calendar tiene límites de cuota (ver GOOGLE_CALENDAR_SETUP.md)

---

## 🤝 Contribuir

Si encuentras errores o quieres contribuir:
1. Haz fork del proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

---

## 📄 Licencia

Este proyecto está bajo la licencia MIT - ver el archivo LICENSE para más detalles.

---

## 🆘 Soporte

Si tienes problemas o preguntas:
- Abre un Issue en GitHub
- Revisa la documentación en `GOOGLE_CALENDAR_SETUP.md`
- Contacta al equipo de desarrollo

---

¡Listo! 🎉 Ahora puedes empezar a generar tus horarios universitarios de manera inteligente.
