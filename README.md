# ¿Qué Horario Elijo?

**English** · [Español](README.es.md)

[![Live Demo](https://img.shields.io/badge/demo-live-success)](https://osmarghz.github.io/Que-Horario-Elijo-Web/)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE)

A web application for planning university class schedules without time conflicts. Upload the course offering PDF (or try the built-in sample catalog), select the sections you want to consider, configure your constraints, and compare every valid combination.

I built it for students at BUAP's Faculty of Computer Science (FCC, Mexico). Every semester, students go through a PDF with hundreds of course sections (each identified by a 5-digit NRC) and manually test combinations until one fits. This app automates the process and exports the chosen schedule to Excel, JSON, Google Calendar, or a shareable link.

The UI and domain identifiers are in Spanish because the target users are Spanish-speaking university students.

**Live demo:** https://osmarghz.github.io/Que-Horario-Elijo-Web/  
*(Click **Probar con materias de ejemplo** on the home screen to test the full flow without a BUAP PDF.)*

## Screenshots

| Home | Course selection | Weekly schedule & exports |
|---|---|---|
| ![Home screen](docs/screenshots/home.png) | ![Course selection](docs/screenshots/selection.png) | ![Weekly schedule view](docs/screenshots/schedule.png) |

## Features

1. **Catalog import:** upload an FCC BUAP course schedule PDF (or load the built-in fictional catalog / sample PDF).
2. **Section selection:** search courses by name, professor, or NRC, grouped by course in collapsible cards; selections persist across screens.
3. **Constraints:** set minimum and maximum number of courses, maximum daily hours on campus (including gaps), and allowed days/time windows.
4. **Weekly calendar view:** browse all valid combinations, sorted by course count or total campus hours.
5. **Export & sharing:**
   - **Excel (`.xlsx`):** formatted weekly grid with merged multi-hour blocks and color-coded courses (ExcelJS).
   - **JSON:** export and re-import schedules later.
   - **Google Calendar:** OAuth sign-in and batch creation of recurring weekly events (`RRULE`).
   - **Shareable links:** store a schedule in Supabase/PostgreSQL with an automatically expiring 6-month UUID link.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Material UI 7, Vite 7, Framer Motion, ExcelJS |
| Backend | Python 3.11+, FastAPI, Pydantic, Uvicorn |
| PDF parsing | PyMuPDF (`pymupdf`), regular expressions, pandas |
| Persistence (optional) | Supabase (PostgreSQL with Row Level Security) |
| External integrations | Google Identity Services + Google Calendar API v3 |
| Tests & CI | `unittest`, FastAPI `TestClient` (`httpx`), ESLint, GitHub Actions |

## Architecture

```text
PDF / Sample catalog
        │
        ▼
backend/extraer_pdf.py ──► catalog (NRC, course, professor, schedule)
                                   │
React: selection + constraints ────┤
                                   ▼
backend/schemas.py ──► backend/generar_horarios.py ──► valid schedules
                                                              │
                                                              ├──► Weekly view / Excel / JSON / Google Calendar
                                                              └──► backend/storage.py ──► Supabase (optional)
```

### Modular layout

- `backend/app.py` — HTTP routes, CORS, size/combination guardrails, and compact error handlers.
- `backend/schemas.py` — Pydantic validation models for schedules, constraints, and shared-link payloads.
- `backend/extraer_pdf.py` — PyMuPDF text extraction, NRC-based row splitting, regex parsing of the 9-column FCC BUAP layout, hour validation, and skipped-row counting.
- `backend/generar_horarios.py` — Schedule block parsing (expanding grouped days like `LJ` into Monday and Thursday), conflict detection, stay calculation, and exhaustive combination filtering.
- `backend/storage.py` — Optional Supabase client for the export counter (atomic SQL RPC with fallback) and 6-month shareable schedules.
- `src/utils/api.js` — Shared API URL, limits, course-name normalization, and error extraction.
- `src/screens/` & `src/hooks/useGoogleCalendar.js` — Step-by-step UI screens and Google Calendar OAuth hook.

## Design Decisions

- **Exhaustive search with explicit guardrails (not backtracking):** `generar_horarios.py` enumerates candidates with `itertools.combinations` and filters by course uniqueness, time overlaps, day/time windows, and daily stay. Before running, the API computes candidate count via `math.comb` and rejects requests above 100,000 candidates.
- **Explicit error over silent truncation:** if more than 5,000 valid schedules are found, the API asks the user to narrow the selection instead of returning a partial list.
- **Half-open intervals `[start, end)`:** back-to-back classes (e.g., 09:00–10:00 and 10:00–11:00) do not conflict.
- **Stateless schedule generation:** each `/generar-horarios/` request carries its own catalog instead of relying on server-side global state.
- **Input and file-handling limits:** PDFs are limited to 4 MB, 40 pages, and no password; uploads are written to a randomly named `TemporaryDirectory` (client filenames are never used as paths) and deleted immediately. Catalogs allow up to 500 sections and 20 selected sections.
- **Optional external services:** running locally requires no Supabase or Google credentials. When `SUPABASE_URL` / `SUPABASE_SERVICE_KEY` are absent, core scheduling works normally and sharing endpoints return HTTP 503.

## Running Locally

Requirements: **Node.js 22+** and **Python 3.11 or 3.12**.

### 1. Install dependencies

```sh
npm ci
python3 -m venv .venv
.venv/bin/python -m pip install -r backend/requirements-dev.txt
```

### 2. Start backend and frontend

Terminal 1 — API (runs without `.env` in local mode):

```sh
.venv/bin/python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000 --reload
```

Terminal 2 — Frontend:

```sh
npm run dev
```

Open `http://localhost:5173/Que-Horario-Elijo-Web/`.

> **Optional integrations (Supabase & Google Calendar):** copy `.env.example` to `.env`, run `database/schema.sql` in Supabase's SQL Editor, and set `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `VITE_GOOGLE_CLIENT_ID`, and `VITE_GOOGLE_API_KEY`.

## Tests & Validation

```sh
.venv/bin/python -m unittest discover -s tests -v
npm run lint
npm run build
```

- `tests/test_domain.py` — conflicts, adjacent intervals, grouped days (`LJ`), normalized course deduplication, campus stay limits, and PDF row parsing (including invalid hours and `Ü`).
- `tests/test_schemas.py` — validation of invalid requests and shared-schedule payloads.
- `tests/test_api.py` — full PDF → API → schedule round trip, skipped-row reporting, size/limit errors, and storage states (disabled, invalid UUID, not found, expired).

GitHub Actions (`.github/workflows/ci.yml`) runs these checks on pushes and pull requests to `main`.

## Limitations

- The PDF parser targets the FCC BUAP schedule layout and does not perform OCR. Rows that cannot be parsed are skipped, and the UI warns how many were omitted.
- Two sections are treated as the same course if they share the same normalized name (ignoring case and extra whitespace).
- Walking/travel time between classrooms is not modeled.
- Public sharing and export-counter endpoints do not enforce per-user authentication or rate limiting.

## License

Licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)**. See [LICENSE](LICENSE) for the full text and [COPYRIGHT.md](COPYRIGHT.md) for authorship and commercial licensing inquiries.

---

Built by Osmar Javier Hernandez Prado · [GitHub](https://github.com/OsmarGHz)
