# CLAUDE.md

Guidance for Claude when working in this project.
**Keep this file current:** when a change affects anything written here, update it in the same piece of work and add a line to the change log.

## What this is
Koderz is a beginner web-development learning platform. The owner is rebuilding it step by step for a university viva and must be able to explain every line.

## Rules
- The owner knows basic HTML, CSS and JavaScript. Keep code simple and do not add features that were not asked for.
- Write a comment for every line or small group of lines, in simple everyday English. A comment must match what the code really does.
- Every error answer is JSON in the shape `{ message: "..." }`. Never use `{ error: "..." }`.
- Never print, open or share `backend/.env`. The secret key stays in the backend only.

## Backend (`backend/`)
Node.js, Express 5 (CommonJS, so `require`) and Supabase. Run these inside `backend/`:
- `npm install` installs the packages
- `npm run dev` starts the server and restarts it when a file changes
- `npm start` starts it without restarting
- Check that it works: http://localhost:5000/api/health

Settings in `backend/.env`: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`. Optional: `PORT`, `CLIENT_ORIGIN`.

| Place | What is in it |
|---|---|
| `server.js` | Loads `.env`, then starts the app |
| `app.js` | Connects every address group to its file; also serves the built React site from `frontend/dist` if that folder exists |
| `config/supabase.js` | The three Supabase connections |
| `middleware/` | `requireAuth` (logged in?), `requireAdmin` (admin?), `errorHandler` |
| `utils/` | `database`, `httpError`, `progress`, `quiz`, `validation` |
| `routes/` | `content`, `courses`, `dashboard`, `lessons`, `practice`, `profile`, `quizzes` |
| `routes/admin/` | `index` protects everything here; `crudRouter` builds the routes of `lessons` and `exercises`; also `content`, `stats`, `users` |

A request goes: browser -> `app.js` -> `requireAuth` -> route file -> Supabase. Express 5 sends errors from routes to `errorHandler`, so routes need no try/catch.
File names must match the names in `require(...)` exactly: `quizzes.js` (two z), `validation.js` (no s).
Only `/api/health`, `/api/config` and `/api/content` work without login.

## Frontend (`frontend/`)
React 19 with Vite (plain JavaScript, no TypeScript) and React Router. Run these inside `frontend/`, while the backend also runs:
- `npm run dev` starts the site on http://localhost:5173 (Vite sends `/api` on to port 5000)
- `npm run build` makes the final files in `dist/`
- `npm run lint` checks the code

| Place in `src/` | What is in it |
|---|---|
| `main.jsx`, `App.jsx` | Starts React; the list of all addresses and the guards |
| `pages/` | One file for each address |
| `components/` | Shared pieces. `dashboard/`, `playground/` and `admin/` belong to one page |
| `context/` | `AuthContext` (user, profile, logout), `ToastContext` (short messages) |
| `hooks/` | `useApi` (load data), `useTitle`, `useSaved` (localStorage), `usePractice` (stars), `useIsPhone` |
| `lib/` | Plain JavaScript: `api` (the only way to our backend), `supabase` (login only), `adminContent` (describes the admin tabs), challenge code |
| `css/` | Same files as the old site. Do not rename classes |

- `RequireLogin` and `RequireAdmin` only hide pages. The real protection is in the backend.
- Student code runs only inside an `<iframe>` with `sandbox="allow-scripts"`, never with `allow-same-origin`.
- The Beeline game was removed from the frontend. The backend still has its unused parts (`game-levels` routes, `game_levels` table, `game-...` stars).
- The old site (plain HTML and JavaScript) is the model for look and behaviour.
- `viva/Koderz-react-guide.docx` explains every frontend file. It quotes the code, so it gets out of date when files change.

## Deploy on Render (one Web Service)
The owner pushes to GitHub and deploys by hand. Root Directory stays empty. The root `package.json` only holds these two commands:
- Build Command: `npm run build` (installs and builds the frontend, then installs the backend)
- Start Command: `npm start` (starts the backend, which also serves the React site)
- Environment variables: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`. Do not set `PORT`; Render does that.
- Supabase, Authentication, URL Configuration: Site URL = the Render address, and add `<Render address>/reset-password` to Redirect URLs.

In `app.js` the order matters: `/api` routes, then the `/api` 404, then the React files, then `errorHandler`. For daily work still use port 5173; port 5000 shows the last build, not the newest code.

## Change log
- 2026-12-24: Removed the Beeline game from the frontend (page, menu links, badge, admin tab, CSS). Backend and database unchanged.
- 2026-12-24: `app.js` now serves `frontend/dist`, and a root `package.json` has the build and start commands for Render.
- 2026-12-24: Built the complete React frontend (all pages of the old site) and wrote `viva/Koderz-react-guide.docx`.
- 2026-12-23: Backend review. Renamed `quizes.js` to `quizzes.js` and `validations.js` to `validation.js`, made `requireAdmin` answer with `{ message }`, set `main` to `server.js` in `package.json`, improved comments. Created this file.
