# Deployment Guide

This project deploys as two independent services:

- **Frontend:** static React/Vite bundle deployed to **GitHub Pages** automatically via `.github/workflows/deploy.yml` on pushes to `main`.
- **Backend:** FastAPI service deployed to **Heroku** from the `backend/` subdirectory using `git subtree`.
- **Database (optional):** **Supabase (PostgreSQL)** for the export counter and 6-month shareable links.

---

## 1. Validate locally before deploying

From the repository root:

```sh
.venv/bin/python -m unittest discover -s tests -v
npm run lint
npm run build
```

All tests, lint checks, and the production build must pass before pushing.

---

## 2. Standard release flow

When a release changes **both backend and frontend**, deploy the backend first so new endpoints or schema changes are live before the updated UI ships.

### Step 1 — Commit changes on `main`

```sh
git status
git add .
git commit -m "feat: concise summary of changes"
```

### Step 2 — Deploy `backend/` to Heroku

```sh
git subtree push --prefix backend heroku main
```

Verify the live health endpoint:

```sh
curl https://<heroku-app-name>.herokuapp.com/health
# Expected: {"status":"ok","version":"...","storage":"supabase"}
```

### Step 3 — Push to GitHub (CI + GitHub Pages)

```sh
git push origin main
```

This triggers:
- **CI** (`.github/workflows/ci.yml`): backend test suite, ESLint, and Vite build.
- **GitHub Pages** (`.github/workflows/deploy.yml`): builds `dist/` and publishes the updated frontend.

> **Shortcut:** if you only modified frontend files, `git push origin main` is enough. If you modified backend files, run both `git subtree push --prefix backend heroku main` and `git push origin main`.

---

## 3. One-time environment setup

### Heroku (Backend)

1. Install the Heroku CLI and sign in:
   ```sh
   heroku login
   heroku git:remote -a <heroku-app-name>
   ```
2. Configure **Settings → Config Vars** in the Heroku dashboard:
   - `SUPABASE_URL` — Supabase project URL.
   - `SUPABASE_SERVICE_KEY` — Supabase `service_role` key (server-side only).
   - `CORS_ORIGINS` *(optional)* — comma-separated list of allowed frontend origins (defaults to `localhost:5173` and GitHub Pages).

### GitHub Actions (Frontend)

Configure **Settings → Secrets and variables → Actions** in GitHub:
- `VITE_GOOGLE_CLIENT_ID` — Google OAuth Client ID (for Google Calendar export).
- `VITE_GOOGLE_API_KEY` — Google API key, restricted in Google Cloud Console by HTTP referrer and limited to the Google Calendar API.

### Supabase (Database)

1. Run `database/schema.sql` in the Supabase SQL Editor to create `export_stats`, `shared_schedules`, Row Level Security (RLS) policies, and the atomic `increment_export_counter()` function.
2. Confirm that RLS is enabled on both `export_stats` and `shared_schedules`.
