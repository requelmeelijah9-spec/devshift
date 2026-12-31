# DevShift V2

An obsidian-themed, interactive transition platform for developers moving into AI engineering.

## Architecture

Zero-dependency **Vanilla HTML / CSS / ES Modules** frontend with a **FastAPI/SQLite-ready** sync adapter (`js/lib/store.js`). Starts completely clean at **0%** for every new user in `localStorage`—no mock data, no hardcoded profiles, no build step required.

```text
index.html              # Semantic shell + 30-second First Win hero
css/
  tokens.css            # Obsidian Design System tokens (#0B0D10 / #13161C / #232833)
  app.css               # Glass header, split sandboxes, milestone strip, micro-interactions
js/
  main.js               # App entry point & state wiring
  data/
    codeSamples.js      # TypeScript & Python snippets across 15 modules
    exercises.js        # 5 sandboxed JavaScript lab exercises
    patterns.js         # Architecture patterns & failure modes
    roadmap.js          # 5 phases, 15 modules, hero shift diffs
  lib/
    clipboard.js        # One-click copy helper with visual confirmation
    highlight.js        # Lightweight syntax highlighter
    runner.js           # Sandboxed Web Worker test runner (2s timeout)
    store.js            # localStorage persistence + FastAPI/SQLite sync adapter
  ui/
    costLab.js          # Token & model routing cost estimator
    firstWin.js         # 30-second onboarding live playground
    hero.js             # Compact before/after shift switcher
    palette.js          # Command palette (Ctrl+K / ⌘K)
    patterns.js         # Expandable architecture pattern flows
    roadmap.js          # Phase milestone tracker + side-by-side lab sandboxes
```

## Features in V2

- **Obsidian Design System** — `#0B0D10` canvas, `#13161C` elevated cards, `#232833` subtle borders, crisp emerald (`#10B981`) and cyan (`#22D3EE`) accents, plus a Light theme toggle.
- **30-Second Onboarding ("First Win")** — Drops new devs straight into an editable, sandboxed playground above the fold with instant pass/fail confirmation.
- **Interactive Lab Modules** — Side-by-side editor and live test-output pane with one-click Copy, Reset, and auto-completion when all checks pass.
- **Clean Progress Milestones** — 5-phase milestone strip starting at `0%` in `localStorage`, with clickable phase jump buttons and `Ctrl+K` / `⌘K` search.

## Run Locally

Serve the folder over HTTP (ES modules require a local server):

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Optional FastAPI / SQLite Sync Contract

To hook up user accounts or synced snippets later, pass `{ apiBaseUrl: "http://127.0.0.1:8000" }` to `createSyncClient` in `js/main.js` and expose:

- `GET /api/progress` → returns `{ done, firstWin, lang, theme, drafts, onboardingDraft }`
- `PUT /api/progress` → persists the JSON payload in SQLite
