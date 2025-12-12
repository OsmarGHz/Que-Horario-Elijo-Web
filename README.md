# ¿Qué Horario Elijo? (Schedule Optimizer)

> **University Schedule Generator**  
> Automates finding conflict-free class combinations from 200+ sections.

[![Live Demo](https://img.shields.io/badge/demo-live-success)](https://osmarghz.github.io/Que-Horario-Elijo-Web/)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE)
[![Made with React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)

*A student project addressing a scheduling problem faced by 3,500+ students at BUAP's Faculty of Computer Science (Mexico)*

---

## What It Does

This tool automates the tedious process of creating university class schedules:

1. **Upload PDF:** Import your university's official schedule document (list of professors, subjects, and class times)
2. **Select Classes:** Choose which professors/sections you want to take
3. **Generate Combinations:** Automatically creates all possible schedule combinations without time conflicts
4. **Export:** Save your favorite schedule to Excel, JSON, or Google Calendar

## Why I Built This

At BUAP's Faculty of Computer Science (3,500+ students), we receive a PDF with 200+ class sections each semester. Manually checking which combinations don't conflict takes hours. This tool does it in seconds.

**Current Reach:** Shared with ~200 students via WhatsApp groups. Open-sourced for anyone facing similar scheduling challenges.

---

## Live Demo

**🌐 https://osmarghz.github.io/Que-Horario-Elijo-Web/**

*Try it with the course schedule PDF from BUAP's Faculty of Computer Science*


---

## Key Features

### PDF Import
- Extracts course data from university schedule PDFs (PyMuPDF)
- Parses: course codes (NRC), subject names, professors, schedules, classrooms
- Cleans and validates data with Pandas

### Smart Combination Generator
- Generates all possible schedules based on selected courses
- Automatically detects and prevents time conflicts
- Filter options: skip specific days, prefer morning/afternoon classes

### Schedule Visualization
- Weekly calendar view with color-coded courses
- Browse through all valid combinations
- Sort by fewest courses or shortest campus hours

### Export Options
- **Excel:** Formatted spreadsheet with weekly schedule
- **JSON:** Complete data structure
- **Google Calendar:** Direct sync
- **Share Link:** Send schedules with unique URLs (6-month expiration)

---

## Tech Stack

### Frontend
```
React 18          - UI Library
Material-UI (MUI) - Component Library
Vite              - Build Tool & Dev Server
Framer Motion     - Animations
ExcelJS           - Excel Export
```

### Backend
```
FastAPI           - Modern Python Web Framework
Python 3.14       - Programming Language
Pandas            - Data Processing
PyMuPDF (fitz)    - PDF Parsing
Uvicorn           - ASGI Server
```

### Database
```
Supabase          - PostgreSQL as a Service
PostgreSQL        - Relational Database
```

### Deployment
```
GitHub Pages      - Frontend Hosting
Heroku            - Backend Hosting
GitHub Actions    - CI/CD (optional)
```

---

## Installation & Usage

### Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.11+
- **Supabase** account (free tier available)

### 1. Clone Repository

```bash
git clone https://github.com/OsmarGHz/Que-Horario-Elijo-Web.git
cd Que-Horario-Elijo-Web
```

### 2. Configure Database

1. Create a project on [Supabase](https://supabase.com)
2. Go to **SQL Editor** and run `database/schema.sql`
3. Copy **Project URL** and **Service Role Key** from API Settings

### 3. Configure Environment Variables

```bash
cp .env.example .env
# Edit .env with your Supabase credentials
```

### 4. Install Dependencies

**Frontend:**
```bash
npm install
```

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\\Scripts\\activate
pip install -r requirements.txt
```

### 5. Run in Development

**Terminal 1 - Backend:**
```bash
cd backend
python -m uvicorn app:app --reload
# Backend at http://localhost:8000
```

**Terminal 2 - Frontend:**
```bash
npm run dev
# Frontend at http://localhost:5173
```

### 6. Use the Application

1. Open http://localhost:5173
2. Upload schedule PDF (or use JSON)
3. Select desired subjects
4. Configure preferences (free days, schedule, etc.)
5. Generate combinations
6. Export your favorite schedule

---

## Screenshots

*TODO: Add interface screenshots*

---

## System Architecture

```
┌─────────────┐         ┌──────────────┐         ┌────────────┐
│    User     │ ◄─────► │   Frontend   │ ◄─────► │  Backend   │
│  (Browser)  │         │   (React)    │         │  (FastAPI) │
└─────────────┘         └──────────────┘         └────────────┘
                               │                        │
                               │                        ▼
                               │                  ┌────────────┐
                               └─────────────────►│  Supabase  │
                                                  │ PostgreSQL │
                                                  └────────────┘
```

**Data Flow:**
1. User uploads PDF → Backend parses with PyMuPDF
2. Backend processes with Pandas → Returns cleaned subjects
3. User selects subjects → Backend generates combinations
4. Frontend renders calendars → User exports/shares
5. Export/Share → Increments counter in Supabase

---

## Technical Challenges Solved

### 1. Efficient Combinatorial Algorithm
**Problem:** Generate all combinations without memory explosion  
**Solution:** Recursive algorithm with backtracking that validates conflicts on-the-fly

### 2. Automatic Link Expiration
**Problem:** Shared links should expire after 6 months  
**Solution:** PostgreSQL `INTERVAL '6 months'` + backend verification

### 3. Dynamic URLs (Local vs Production)
**Problem:** Hardcoded links didn't work on localhost  
**Solution:** `window.location.origin` + backend returns only IDs

### 4. Persistence on Ephemeral Heroku
**Problem:** Counter reset every 24h (ephemeral filesystem)  
**Solution:** Migration to Supabase PostgreSQL with UPSERTs

### 5. Parsing Unstructured PDFs
**Problem:** University PDFs without consistent format  
**Solution:** Regex patterns + Pandas validation + exception handling

---

## License

This project is licensed under **AGPL-3.0**. See [LICENSE](LICENSE) for details.

### Commercial Use
For use without AGPL-3.0 restrictions, contact for commercial licensing.  
See [COPYRIGHT.md](COPYRIGHT.md) for more information.

---

## Author

**Osmar Javier Hernandez Prado**  
- GitHub: [@OsmarGHz](https://github.com/OsmarGHz)  
- Project: Engineering Student  
- Email: [contacto-que-horario-elijo@googlegroups.com]

---

## Acknowledgments

- BUAP Faculty of Computer Science for the problem that inspired this project
- FastAPI and React communities for excellent documentation
- Supabase for their outstanding PostgreSQL platform

---

## Future Improvements

- [ ] Save favorite schedules (user accounts)
- [ ] Export schedule as PDF
- [ ] Mobile app version

---