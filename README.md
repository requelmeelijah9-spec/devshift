# DevShift

A study roadmap for developers moving into AI engineering.

## Architecture

Zero-build **Vanilla HTML / CSS / ES Modules** frontend backed by **Supabase** (Postgres + Auth + Row Level Security). Works offline-first in `localStorage` with no backend setup required.

```text
index.html            # Semantic shell (no bundler required)
css/
  tokens.css          # Obsidian dark & light theme tokens
  app.css             # Layout, cards, labs, command palette
js/
  main.js             # Entry point
  config.example.js   # Supabase URL & publishable key template
  data/               # Roadmap, TS/Python samples, exercises, patterns
  lib/                # Syntax highlighter, Web Worker runner, Supabase sync
  ui/                 # Hero diff, roadmap, patterns, cost lab, palette
supabase/
  schema.sql          # Tables, indexes, explicit grants, and RLS policies
```

## Features

- **15 Trackable Modules** — Check off modules across 5 phases with segmented progress bars.
- **TypeScript & Python Samples** — Switch code examples between TS and Python.
- **5 Interactive JS Labs** — Repair JavaScript exercises in a sandboxed Web Worker.
- **Architecture Patterns** — Expandable flow diagrams with common failure modes.
- **Model Cost Estimator** — Estimate monthly token costs and small-model routing savings.
- **Command Palette** — Search and jump to modules with `Ctrl+K` / `⌘K`.
- **Offline-First + Supabase Sync** — Defaults to `localStorage`; syncs to `public.user_progress` via PostgREST when connected with an authenticated user session.

## Run Locally

Serve the folder with any static server (ES modules require HTTP):

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Supabase Setup

1. Create a Supabase project (nearest available region to East Africa is `eu-central-1` / Frankfurt).
2. Run [`supabase/schema.sql`](supabase/schema.sql) in **SQL Editor → New query** to create `public.user_progress`, `public.snippets`, indexes, and RLS policies.
3. Copy `js/config.example.js` to `js/config.js` and add your **Project URL** and **publishable key** (never use `service_role` in frontend code).
