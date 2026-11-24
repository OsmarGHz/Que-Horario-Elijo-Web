# ¿Qué Horario Elijo?

[English](README.md) · **Español**

[![Demo en vivo](https://img.shields.io/badge/demo-live-success)](https://osmarghz.github.io/Que-Horario-Elijo-Web/)
[![Licencia: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE)

Aplicación web para armar horarios universitarios sin choques. Subes el PDF de oferta académica (o pruebas el catálogo de ejemplo), eliges las secciones que te interesan, defines tus restricciones y comparas todas las combinaciones válidas.

La hice para estudiantes de la Facultad de Ciencias de la Computación (FCC) de la BUAP. Cada semestre toca revisar un PDF con cientos de secciones (identificadas por un NRC de 5 dígitos) y probar combinaciones a mano hasta encontrar una que funcione. Esta aplicación automatiza el proceso y permite exportar el horario elegido a Excel, JSON, Google Calendar o un enlace compartible.

**Demo en vivo:** https://osmarghz.github.io/Que-Horario-Elijo-Web/  
*(Pulsa **Probar con materias de ejemplo** en la pantalla inicial para probar el flujo completo sin un PDF de la BUAP.)*

## Capturas

| Inicio | Selección de materias | Vista semanal y exportaciones |
|---|---|---|
| ![Pantalla de inicio](docs/screenshots/home.png) | ![Selección de materias](docs/screenshots/selection.png) | ![Vista semanal del horario](docs/screenshots/schedule.png) |

## Qué hace

1. **Importación de catálogo:** sube un PDF con el formato de la FCC BUAP o usa el catálogo / PDF ficticio incluido en el proyecto.
2. **Selección de secciones:** busca por materia, profesor o NRC en tarjetas colapsables agrupadas por materia; la selección se conserva al navegar entre pantallas.
3. **Restricciones:** define mínimo y máximo de materias, horas máximas de estancia diaria (incluyendo huecos) y días/horarios disponibles.
4. **Vista semanal:** navega entre todas las combinaciones válidas y ordénalas por cantidad de materias o por horas de estancia.
5. **Exportación y compartir:**
   - **Excel (`.xlsx`):** horario semanal con formato, colores por materia y celdas combinadas (ExcelJS).
   - **JSON:** descarga y vuelve a importar horarios guardados.
   - **Google Calendar:** inicio de sesión con OAuth y creación en lote de eventos semanales recurrentes (`RRULE`).
   - **Enlaces compartibles:** guarda un horario en Supabase/PostgreSQL con un enlace UUID que expira a los 6 meses.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 19, Material UI 7, Vite 7, Framer Motion, ExcelJS |
| Backend | Python 3.11+, FastAPI, Pydantic, Uvicorn |
| Parsing de PDF | PyMuPDF (`pymupdf`), expresiones regulares, pandas |
| Persistencia (opcional) | Supabase (PostgreSQL con Row Level Security) |
| Integraciones externas | Google Identity Services + Google Calendar API v3 |
| Pruebas y CI | `unittest`, `TestClient` de FastAPI (`httpx`), ESLint, GitHub Actions |

## Arquitectura

```text
PDF / Catálogo de ejemplo
        │
        ▼
backend/extraer_pdf.py ──► catálogo (NRC, materia, profesor, horario)
                                   │
React: selección + restricciones ──┤
                                   ▼
backend/schemas.py ──► backend/generar_horarios.py ──► combinaciones válidas
                                                              │
                                                              ├──► Vista semanal / Excel / JSON / Google Calendar
                                                              └──► backend/storage.py ──► Supabase (opcional)
```

### Estructura modular

- `backend/app.py` — Rutas HTTP, CORS, límites de tamaño/combinaciones y manejo uniforme de errores.
- `backend/schemas.py` — Modelos Pydantic para validar catálogos, restricciones y datos de horarios compartidos.
- `backend/extraer_pdf.py` — Extracción con PyMuPDF, separación por NRC, regex de 9 columnas del formato FCC BUAP, validación de horas y conteo de filas omitidas.
- `backend/generar_horarios.py` — Parsing de bloques (expande días agrupados como `LJ` a lunes y jueves), detección de empalmes, cálculo de estancia y enumeración con filtrado.
- `backend/storage.py` — Cliente opcional de Supabase para el contador de exportaciones (RPC atómico con respaldo) y enlaces compartidos con expiración a 6 meses.
- `src/utils/api.js` — URL de API, límites, normalización de materias y extracción de errores compartidos en el frontend.
- `src/screens/` y `src/hooks/useGoogleCalendar.js` — Pantallas del flujo y hook de OAuth para Google Calendar.

## Decisiones de diseño

- **Búsqueda exhaustiva con límites explícitos (no backtracking):** `generar_horarios.py` recorre candidatas con `itertools.combinations` y filtra materias repetidas, choques, ventanas horarias y estancia diaria. Antes de ejecutar, la API calcula las candidatas con `math.comb` y rechaza solicitudes que pasen de 100 000.
- **Error explícito antes que truncar:** si hay más de 5 000 horarios válidos, la API pide acotar la búsqueda en lugar de devolver una lista incompleta.
- **Intervalos semiabiertos `[inicio, fin)`:** una clase que termina a las 10:00 no choca con una que empieza a las 10:00.
- **Generación sin estado global:** cada petición a `/generar-horarios/` envía su propio catálogo en vez de depender de variables globales en memoria.
- **Límites de entrada y archivos temporales:** PDFs de hasta 4 MB, 40 páginas y sin contraseña; se procesan en un `TemporaryDirectory` aleatorio (nunca se usa el nombre enviado por el cliente) que se borra al terminar. Hasta 500 secciones por catálogo y 20 seleccionadas.
- **Servicios externos opcionales:** correr en local no requiere cuentas de Supabase ni Google. Sin `SUPABASE_URL` / `SUPABASE_SERVICE_KEY`, el flujo principal funciona normal y los endpoints de compartir responden 503.

## Ejecutar en local

Requisitos: **Node.js 22+** y **Python 3.11 o 3.12**.

### 1. Instalar dependencias

```sh
npm ci
python3 -m venv .venv
.venv/bin/python -m pip install -r backend/requirements-dev.txt
```

### 2. Iniciar backend y frontend

Terminal 1 — API (arranca sin `.env` en modo local):

```sh
.venv/bin/python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000 --reload
```

Terminal 2 — Frontend:

```sh
npm run dev
```

Abre `http://localhost:5173/Que-Horario-Elijo-Web/`.

> **Integraciones opcionales (Supabase y Google Calendar):** copia `.env.example` a `.env`, ejecuta `database/schema.sql` en el SQL Editor de Supabase y configura `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `VITE_GOOGLE_CLIENT_ID` y `VITE_GOOGLE_API_KEY`.

## Pruebas y validación

```sh
.venv/bin/python -m unittest discover -s tests -v
npm run lint
npm run build
```

- `tests/test_domain.py` — choques, clases contiguas, días agrupados (`LJ`), normalización de materias, estancia diaria y parser de texto (incluyendo horas inválidas y `Ü`).
- `tests/test_schemas.py` — validación de entradas inválidas y horarios compartidos.
- `tests/test_api.py` — recorrido completo PDF → API → horarios, filas omitidas, límites y estados de persistencia (desactivado, UUID inválido, no encontrado, expirado).

GitHub Actions (`.github/workflows/ci.yml`) corre estas comprobaciones en cada push y pull request a `main`.

## Limitaciones

- El parser reconoce el formato de PDF de la FCC BUAP y no hace OCR. Las filas que no puede leer se omiten y la interfaz avisa cuántas fueron.
- Dos secciones se consideran la misma materia si coinciden al normalizar su nombre (sin distinguir mayúsculas ni espacios extra).
- No considera tiempo de traslado entre salones.
- Los endpoints de enlaces compartidos y contador no tienen autenticación ni límite de peticiones por usuario.

## Licencia

Distribuido bajo **GNU Affero General Public License v3.0 (AGPL-3.0)**. Consulta el texto completo en [LICENSE](LICENSE) y la información de autoría y licenciamiento comercial en [COPYRIGHT.md](COPYRIGHT.md).

---

Hecho por Osmar Javier Hernandez Prado · [GitHub](https://github.com/OsmarGHz)
