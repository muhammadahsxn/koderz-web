# Koderz

**Learn. Code. Build.** A web-development learning platform for beginners.

![React 19](https://img.shields.io/badge/React-19-61DAFB)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF)
![Express 5](https://img.shields.io/badge/Express-5-000000)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E)

Koderz teaches HTML, CSS and JavaScript in the browser. Students read short lessons, try the code right away, solve challenges that are checked automatically, fly a bee through a coding game and take quizzes. Admins manage the content from the website.

It is a full-stack project: a React frontend, a Node.js and Express API, and a Supabase (PostgreSQL) database.

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Pages](#pages)
- [How it works](#how-it-works)
- [API overview](#api-overview)
- [Security](#security)
- [Deploy on Render](#deploy-on-render)
- [Troubleshooting](#troubleshooting)

## Features

**For students**
- **Courses and lessons** in HTML, CSS and JavaScript, with live examples and saved progress.
- **Quizzes** of up to 15 questions, picked and graded on the server.
- **Playground** with HTML, CSS and JavaScript, a console, templates and saved projects.
- **Code challenges** that check the code automatically.
- **Beeline**, a game where JavaScript code flies a bee to every flower.
- **Dashboard** with progress, an activity chart, XP, levels, streaks and badges.
- **Certificates** to print, for every lesson of a course plus at least 70% on its quiz.
- **Account** with sign-up, login, password reset, name and profile picture.

The playground, the challenges and the game also work without an account.

**For admins**
- Add, edit and delete lessons, quiz questions, challenges, game levels and playground templates.
- See the totals, and all users with their activity.

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React 19, React Router 7, Vite 8, plain JavaScript and CSS |
| Backend | Node.js, Express 5 |
| Database and login | Supabase: PostgreSQL, Auth, Row Level Security (RLS), Storage |
| Hosting | Render, as one Web Service |

## Getting started

You need [Node.js](https://nodejs.org) 22.13 or newer in version 22, or version 24 and up, plus [Git](https://git-scm.com) and a [Supabase](https://supabase.com) project.

### 1. Download the project

```bash
git clone <repository-url>
cd koderz-web
```

### 2. Prepare the database

This version uses the same database as the original Koderz project. The SQL files are in the `database` folder of the original `koderz` repository, not in this one.

If your Supabase project already has the Koderz tables, skip this step. For a new Supabase project, run files 01 to 07 in the Supabase **SQL Editor**, in the order of their numbers: first `migrations` (01 to 03), then `seeds` (04 to 07).

### 3. Add the settings

Create a file named `.env` inside the `backend` folder with these settings. The values are in your Supabase project settings.

| Setting | What it is |
|---|---|
| `SUPABASE_URL` | Address of the Supabase project |
| `SUPABASE_PUBLISHABLE_KEY` | Public key |
| `SUPABASE_SECRET_KEY` | Secret key. Backend only, never commit it |
| `PORT` | Optional. Port of the backend, 5000 if left out |
| `CLIENT_ORIGIN` | Optional. Websites that may call the API, separated by commas |

If you use your own Supabase project, also change `URL` and `KEY` at the top of `frontend/src/lib/supabase.js` to its address and **publishable** key. Both must belong to the same project as `backend/.env`.

### 4. Allow the password reset link

In Supabase, open **Authentication > URL Configuration**. Set the Site URL to `http://localhost:5173` and add `http://localhost:5173/reset-password` to the Redirect URLs.

If the site is already online, keep the online address as the Site URL and only add the local Redirect URL.

### 5. Start the backend

```bash
cd backend
npm install
npm run dev
```

Check that it works: <http://localhost:5000/api/health>

### 6. Start the frontend

Open a second terminal in the main folder:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. Vite sends every `/api` request on to the backend on port 5000, so keep both terminals open.

### 7. Make an admin

Sign up on the site, then run this in the Supabase SQL Editor with the email of that account:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

### Commands

| Folder | Command | What it does |
|---|---|---|
| `backend` | `npm run dev` | Starts the API and restarts it when a file changes |
| `backend` | `npm start` | Starts the API |
| `frontend` | `npm run dev` | Starts the site for development |
| `frontend` | `npm run build` | Makes the final files in `frontend/dist` |
| `frontend` | `npm run lint` | Checks the code |
| main folder | `npm run build` | Installs and builds the frontend, then installs the backend |
| main folder | `npm start` | Starts the backend, which also serves the built site |

## Project structure

```
koderz-web/
├── backend/
│   ├── server.js             loads .env and starts the server
│   ├── app.js                connects the API routes, then the built React site
│   ├── config/supabase.js    the three Supabase connections
│   ├── middleware/           requireAuth, requireAdmin, errorHandler
│   ├── routes/               one file per address group
│   │   └── admin/            everything under /api/admin
│   └── utils/                validation, errors, database, progress and quiz helpers
├── frontend/
│   ├── index.html            the one HTML page that React fills
│   ├── vite.config.js        Vite settings, sends /api to the backend
│   ├── public/               icons
│   └── src/
│       ├── main.jsx          starts React
│       ├── App.jsx           list of all page addresses
│       ├── pages/            one file per page
│       ├── components/       shared pieces, and pieces of single pages
│       ├── context/          login state and short messages
│       ├── hooks/            reusable React logic
│       ├── lib/              API calls, Supabase login, game and challenge code
│       └── css/              stylesheets
├── CLAUDE.md                 working notes for the code
├── package.json              build and start commands for hosting
└── README.md
```

## Pages

| Address | What it shows | Access |
|---|---|---|
| `/` | Landing page | Everyone |
| `/login`, `/signup` | Log in, make an account | Everyone |
| `/forgot-password`, `/reset-password` | Ask for a reset link, choose a new password | Everyone |
| `/playground` | Free coding | Everyone |
| `/challenges`, `/challenges/:id` | All challenges, one challenge | Everyone |
| `/play` | Beeline, the coding game | Everyone |
| `/dashboard` | Progress, activity and badges | Login |
| `/courses`, `/courses/:id` | All courses, one course | Login |
| `/lessons/:id` | One lesson | Login |
| `/quizzes`, `/quizzes/:id` | All quizzes, one quiz | Login |
| `/profile` | Name and picture | Login |
| `/certificate/:id` | Certificate of a course | Login |
| `/admin` | Content, users and totals | Admin |

## How it works

1. The student logs in through Supabase Auth, which gives the browser a login token.
2. The React site calls the API and sends the token with the request.
3. `requireAuth` checks the token with Supabase.
4. The route reads or saves the data in Supabase and answers with JSON.
5. React shows the answer on the page.

For a quiz, the server sends the questions without the answers. When the student submits, the server works out the same questions again, grades them and saves the score.

## API overview

Protected routes need the header `Authorization: Bearer <token>`. Errors look like `{ "message": "Lesson not found." }`.

**Public**

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Is the server running? |
| GET | `/api/config` | Supabase address and publishable key |
| GET | `/api/content/challenges` | All challenges |
| GET | `/api/content/challenges/:id` | One challenge |
| GET | `/api/content/game-levels` | All game levels |
| GET | `/api/content/templates` | All playground templates |

**Login needed**

| Method | Route | Purpose |
|---|---|---|
| GET, PUT | `/api/profile/me` | See own profile, change name |
| PUT, DELETE | `/api/profile/avatar` | Save or remove the picture |
| GET | `/api/courses` | All courses with own progress |
| GET | `/api/courses/:id` | One course with its lessons |
| GET | `/api/lessons/:id` | One lesson |
| POST, DELETE | `/api/lessons/:id/complete` | Mark as completed, or undo |
| GET | `/api/quizzes/:courseId` | Quiz questions, without answers |
| POST | `/api/quizzes/:courseId/submit` | Grade the quiz and save the score |
| GET | `/api/quizzes/attempts/me` | Own quiz results |
| GET | `/api/practice` | Own stars |
| PUT | `/api/practice/:itemId` | Save stars for a level or challenge |
| GET | `/api/dashboard` | Data for the dashboard |

**Admins only**

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/admin/stats` | Totals |
| GET | `/api/admin/users` | All users with their activity |
| GET, POST | `/api/admin/lessons` | List or add lessons |
| PUT, DELETE | `/api/admin/lessons/:id` | Edit or delete a lesson |
| GET, POST | `/api/admin/exercises` | List or add quiz questions |
| PUT, DELETE | `/api/admin/exercises/:id` | Edit or delete a quiz question |
| GET, POST | `/api/admin/content/:type` | List or add content |
| PUT, DELETE | `/api/admin/content/:type/:id` | Edit or delete content |

`:type` is `challenges`, `game-levels` or `templates`.

## Security

- **Keys:** the secret key stays in `backend/.env`, which Git ignores. The browser only gets the publishable key, which is made to be public.
- **Login:** Supabase Auth handles passwords. The API checks the token on every protected route.
- **Admin:** `requireAdmin` checks the role on the server. Hiding the admin page in React is only for looks.
- **Database:** Row Level Security rules limit what a student can read and change.
- **Quizzes:** the correct answers are not sent before the quiz is submitted, and only the server saves scores.
- **Student code:** it runs in the browser inside a sandboxed `<iframe>`, away from the site and the login.

Stars from the game and the challenges are reported by the browser, so they could be faked. They only count for XP and badges, not for quizzes or certificates.

## Deploy on Render

The whole project runs as **one Web Service**: Express serves both the API and the built React site.

1. Push the project to GitHub and create a new **Web Service** on [Render](https://render.com) from the repository.
2. Use these settings:

   | Setting | Value |
   |---|---|
   | Root Directory | leave empty |
   | Build Command | `npm run build` |
   | Start Command | `npm start` |

3. Add the environment variables `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY`. Do not set `PORT`, because Render does that.
4. In Supabase, open **Authentication > URL Configuration**. Set the Site URL to the Render address and add `<Render address>/reset-password` to the Redirect URLs.
5. Open `<Render address>/api/health` to check that the server runs.

## Troubleshooting

| Problem | Solution |
|---|---|
| "Missing settings in backend/.env" | Create `backend/.env` and fill in the three Supabase settings |
| The site opens but no data loads | Start the backend too, and keep its terminal open |
| "Your session has expired" right after login | `frontend/src/lib/supabase.js` and `backend/.env` must use the same Supabase project |
| "A database table is missing" | Run the SQL files, see step 2 |
| The reset link opens the wrong page | Add the address to the Redirect URLs, see step 4 |
| Port 5000 shows an old version | It serves the last build. Use port 5173 while developing |
