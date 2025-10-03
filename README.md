# Synthetic People — MVP

Lightweight local prototype (MVP) for a synthetic-persona research assistant called SyntBot. The project serves a static frontend and provides simple REST endpoints to manage personas and run chat-based research flows. It has a small local SQLite store for personas and a file-backed session store for conversational context.

## What it contains
- `index.html`, `app.js`, `style.css` — frontend UI and SyntBot panel (vanilla JS)
- `server.js` — Express server exposing REST endpoints and static files
- `personas.db` — SQLite database (created after importing personas)
- `sessions.json` — file-backed conversation sessions (created when sessions are used)
- `data.json` — legacy file-backed data (personas & surveys)
- `scripts/` — smoke-tests and helper scripts

## Requirements
- Node.js (v14+ recommended)
- npm

Optional:
- OPENAI_API_KEY — if set, `/api/llm-chat` will call OpenAI's Chat Completion API (gpt-3.5-turbo)

## Quick start

1. Install dependencies

```powershell
cd synthetic-people-mvp
npm install
```

2. Start the server

```powershell
npm start
```

3. Open the site

Open http://localhost:8000 in your browser. Use the SyntBot panel to ask questions. Import personas via the UI or POST to `/api/personas/import`.

## API highlights
- `GET /api/personas` — list personas stored in SQLite
- `POST /api/personas/import` — import personas (CSV body or JSON array)
- `POST /api/llm-chat` — SyntBot chat. Body: `{ message, persona_ids?, session_id? }`
- `POST /api/sessions` — create a session (returns `id`)
- `GET /api/sessions/:id` — read a session object
- `POST /api/sessions/:id/messages` — append a message to a session

## How to push to GitHub

1. Create a new GitHub repository on github.com (or use the `gh` CLI):

   - If you use the website, create an *empty* repository and copy the remote URL.
   - With GitHub CLI:

```powershell
cd synthetic-people-mvp
gh repo create my-org/synthetic-people-mvp --public --source=. --remote=origin --push
```

2. Manual git commands (if not using `gh`):

```powershell
cd synthetic-people-mvp
git init
git add .
git commit -m "Initial commit: Synthetic People MVP"
git remote add origin <paste-your-remote-url-here>
git branch -M main
git push -u origin main
```

Replace `<paste-your-remote-url-here>` with the HTTPS or SSH URL returned by GitHub.

## Notes & next steps
- For production use, migrate sessions to a proper DB and secure endpoints.
- Consider adding tests and CI; there are some smoke-test scripts in `scripts/` you can adapt.

---
If you'd like, I can initialize a git repo here and make the initial commit for you, or I can add a basic GitHub Actions workflow to run the smoke-test on push. Tell me which you'd prefer.
# Synthetic-People MVP


Run locally

1. Open a terminal and change to the `synthetic-people-mvp` directory:

```powershell
cd 'c:\Users\Poornachand\Downloads\SynTera\synthetic-people-mvp'
```

2. Install dependencies (only needed the first time):

```powershell
npm install
```

3. Start the server:

```powershell
npm start
```

4. Open http://localhost:8000 in your browser.

Notes
- The frontend uses Chart.js via CDN and plain DOM JavaScript in `app.js`.
- If you want a different port, set the `PORT` environment variable before starting (PowerShell example): ` $env:PORT = 3000 ; npm start `
