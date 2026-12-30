# DevShift

A study roadmap for developers moving into AI engineering.

## Architecture

Zero-build **Vanilla HTML / CSS / ES Modules** frontend with an optional **FastAPI + SQLite** backend for progress sync and custom snippets.

```text
index.html            # Semantic shell (no bundler required)
css/
  tokens.css          # Obsidian dark & light theme tokens
  app.css             # Layout, cards, labs, command palette
js/
  main.js             # Entry point
  data/               # Roadmap, TS/Python samples, exercises, patterns
  lib/                # Syntax highlighter, Web Worker runner, storage/sync
  ui/                 # Hero diff, roadmap, patterns, cost lab, palette
backend/
  main.py             # FastAPI API + static file serving
  db.py               # SQLite schema and helpers
  requirements.txt    # fastapi, uvicorn
```

## Features

- **15 Trackable Modules** — Check off modules across 5 phases with segmented progress bars.
- **TypeScript & Python Samples** — Switch code examples between TS and Python.
- **5 Interactive JS Labs** — Repair JavaScript exercises in a sandboxed Web Worker.
- **Architecture Patterns** — Expandable flow diagrams with common failure modes.
- **Model Cost Estimator** — Estimate monthly token costs and small-model routing savings.
- **Command Palette** — Search and jump to modules with `Ctrl+K` / `⌘K`.
- **Offline-First + Optional Sync** — Works in `localStorage` by default; auto-syncs with FastAPI + SQLite when served from the backend.

## Run Locally

### Frontend only (offline-first, no build step)

Serve the folder with any static server (ES modules require HTTP):

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

### Full stack (Vanilla frontend + FastAPI + SQLite)

```bash
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload
```

Open `http://127.0.0.1:8000` — the header badge switches from **Local** to **Synced**.

### API Endpoints

- `GET /api/health` — Health check
- `GET /api/state` / `PUT /api/state` — Load or save progress, theme, language, and drafts
- `GET /api/snippets` / `POST /api/snippets` / `DELETE /api/snippets/{id}` — Manage custom code snippets
