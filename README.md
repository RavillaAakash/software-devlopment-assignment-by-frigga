# DevTrack – Project & Issue Management System

A full-stack **MERN** web application for creating, managing, prioritizing, searching, and tracking development tasks and software bugs. Built for the **Software Developer Intern** technical assessment at **Frigga Cloud Labs**.

---

## Problem Statement

Development teams and student/intern builders often track bugs and features across scattered notes, making it hard to see what is pending, in progress, completed, or high priority. **DevTrack** solves this with a focused, responsive dashboard backed by a validated REST API and MongoDB database.

---

## Features

- **Dashboard Overview**
  - Total, Pending (`To Do`), In Progress, Completed, and High-Priority KPI cards
  - Status and priority breakdown progress bars
  - Recent 5 tasks with overdue indicators and quick links to task details
  - Quick "New Task" modal and manual refresh
- **Task & Bug Management (Full CRUD)**
  - Create tasks with title, description, status, priority, and optional due date
  - View full task details on a dedicated route (`/tasks/:id`)
  - Edit tasks inline via modal with client + server validation
  - Quick status updates directly from the task list
  - Delete tasks with an accessible confirmation dialog
- **Search, Filtering & Sorting**
  - Debounced search by task title (regex-safe escaping on the backend)
  - Filter by status (`All`, `To Do`, `In Progress`, `Completed`)
  - Filter by priority (`All`, `Low`, `Medium`, `High`)
  - Sort by newest, oldest, due soonest, due latest, or title (A–Z)
  - One-click **Clear filters**
- **Resilient UI & Accessibility**
  - Responsive layout with desktop sidebar and mobile slide-over drawer (`Escape` to close)
  - Loading states, empty states, error states with retry buttons, and toast notifications
  - Skip-to-content link, semantic landmarks, `aria-modal` dialogs, `aria-invalid` validation states, and focus-visible outlines
  - Live sidebar health indicator powered by `GET /api/health`

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, Tailwind CSS v4, Axios, React Router DOM v6, Lucide React |
| **Backend** | Node.js (v20+; tested on v24.18.0), Express.js v4, CORS, dotenv |
| **Database** | MongoDB, Mongoose v8 |
| **Testing** | Node.js built-in test runner (`node --test`), `mongodb-memory-server` (devDependency) |

---

## Architecture

```text
React UI (client/)
   │  Axios (client/src/services/api.js & taskService.js)
   ▼  Vite dev proxy (/api → http://localhost:5000)
Express App (server/app.js)
   │  CORS → express.json() → Route validation → Controllers
   ▼
Mongoose Model (server/models/Task.js)
   │  Validation, timestamps, compound/single indexes
   ▼
MongoDB (Atlas or local MongoDB)
```

Key architectural choices:
- **Separate `server/app.js` and `server/server.js`**: allows automated tests to import Express without port conflicts.
- **Centralized error & DB-outage handling**: returns consistent JSON error responses (`400`, `404`, `503` when MongoDB is disconnected).
- **Shared frontend utilities & context**: `ToastContext` provides app-wide notifications; `utils/taskConstants.js` prevents duplicated status/priority strings; `utils/formatDate.js` formats due dates in UTC to avoid timezone day-shift bugs.

---

## Folder Structure

```text
DevTrack/
├── client/
│   ├── src/
│   │   ├── components/     # AppLayout, Sidebar, Modal, ConfirmDialog, StatCard, TaskFormModal, Badges, FeedbackStates
│   │   ├── context/        # ToastContext.jsx
│   │   ├── hooks/          # useDebounce.js, useTasks.js, useDashboardStats.js
│   │   ├── pages/          # DashboardPage, TasksPage, TaskDetailPage, NotFoundPage
│   │   ├── services/       # api.js (Axios), taskService.js
│   │   ├── utils/          # formatDate.js, taskConstants.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── tests/              # formatDate.test.js
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/             # db.js, env.js
│   ├── controllers/        # taskController.js, dashboardController.js, healthController.js
│   ├── middleware/         # validateTask.js, validateObjectId.js, requireDbConnection.js, errorHandler.js
│   ├── models/             # Task.js
│   ├── routes/             # taskRoutes.js, dashboardRoutes.js, healthRoutes.js
│   ├── tests/              # api.test.js (10 integration tests)
│   ├── utils/              # ApiError.js, asyncHandler.js, buildTaskQuery.js, seed.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── docs/
│   └── code0-usage-log.md  # Living log for genuine CodeZero activities
├── screenshots/            # UI screenshots (see screenshots/README.md)
├── .gitignore
├── package.json
└── README.md
```

---

## Getting Started

### Prerequisites
- Node.js `v20+` (verified on `v24.18.0`)
- npm `v10+`
- MongoDB Atlas cluster **or** local MongoDB instance

### 1. Install Dependencies
From the project root:
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy the example environment file and insert your real MongoDB connection string (**never commit `.env`**):
```bash
copy server\.env.example server\.env
```

Edit `server/.env`:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/devtrack?retryWrites=true&w=majority
```
*(Or use `mongodb://127.0.0.1:27017/devtrack` for a local MongoDB instance.)*

Optional frontend override (only needed for separate production hosting):
```bash
copy client\.env.example client\.env
```

### 3. (Optional) Seed Sample Data
Populates 8 realistic development tasks/bugs if the collection is empty:
```bash
npm run seed:server
```

### 4. Run the Application
Start backend and frontend in two terminals from the root folder:
```bash
# Terminal 1 – Backend API (http://localhost:5000)
npm run dev:server

# Terminal 2 – React Frontend (http://localhost:5173)
npm run dev:client
```

### 5. Build Frontend for Production
```bash
npm run build:client
```

---

## REST API Documentation

| Method | Endpoint | Description | Success Code |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/health` | API & database connectivity status (`503` if DB disconnected) | `200` |
| `GET` | `/api/dashboard/stats` | Aggregated counts by status/priority + 5 recent tasks | `200` |
| `GET` | `/api/tasks` | List tasks (query: `search`, `status`, `priority`, `overdue`, `sort`) | `200` |
| `GET` | `/api/tasks/:id` | Get a single task by MongoDB ObjectId | `200` |
| `POST` | `/api/tasks` | Create a new task | `201` |
| `PUT` | `/api/tasks/:id` | Update an existing task | `200` |
| `DELETE` | `/api/tasks/:id` | Delete a task by ID | `200` |

### Sample `POST /api/tasks` Request
```json
{
  "title": "Fix login redirect loop on expired session",
  "description": "Clear stale auth state before redirecting once to /login.",
  "status": "In Progress",
  "priority": "High",
  "dueDate": "2026-12-30"
}
```

### Common Error Responses
- `400 Bad Request` — Validation errors (`errors: [{ field, message }]`), invalid ObjectId format, invalid filter parameters, or malformed JSON.
- `404 Not Found` — Task ID does not exist or unknown route.
- `503 Service Unavailable` — MongoDB connection is unavailable.

---

## Testing

Run all automated tests from the root folder:
```bash
npm test
```
Or individually:
```bash
npm run test:server
npm run test:client
```

### Verified Test Results (Executed)
- **Backend API Suite (`npm --prefix server test`) — `10/10` passed (`6.16s`)** using `node --test` + `mongodb-memory-server`:
  - `GET /api/health` connected (`200`)
  - Empty `GET /api/tasks` (`200`) and zeroed `GET /api/dashboard/stats` (`200`)
  - Full CRUD workflow (`POST 201 → GET 200 → PUT 200 → DELETE 200 → GET 404`)
  - Invalid create payloads (`400` with structured field errors)
  - Empty update payload & malformed JSON (`400`)
  - Invalid ObjectId (`400`) & nonexistent valid ObjectId (`404`) across `GET`/`PUT`/`DELETE`
  - Search (including regex-special characters), status filter, priority filter, combined filters, invalid filter (`400`), and dashboard stats aggregation
  - Unknown route (`404`)
  - Disconnected DB handling (`503` on `/api/health`, `/api/tasks`, `/api/dashboard/stats`)
- **Frontend Utility Suite (`npm --prefix client test`) — `3/3` passed (`197ms`)**:
  - UTC date formatting without timezone day-shift
  - ISO timestamp to `YYYY-MM-DD` conversion
  - Overdue detection (ignoring completed tasks)
- **Production Build (`npm --prefix client run build`) — passed (`13.09s`)**:
  - `dist/index.html` (`0.48 kB`), CSS (`31.21 kB`), JS (`281.95 kB`)

> **Not yet completed automatically:** Automated end-to-end browser verification was stopped when you took over the browser tab at `http://localhost:5173`. Please complete your manual UI walkthrough and capture screenshots before final submission.

---

## Screenshots

Save screenshots inside `screenshots/` (see [screenshots/README.md](screenshots/README.md)) and reference them here once captured:
- `screenshots/dashboard.png`
- `screenshots/tasks-list.png`
- `screenshots/create-edit-modal.png`
- `screenshots/task-detail.png`
- `screenshots/mobile-view.png`

---

## CodeZero (`frigga.code0`) Usage Log

> **Important:** Antigravity assisted with scaffolding and testing, **not** CodeZero. Do not claim Antigravity work as CodeZero usage.

Before submitting, complete **3–5 genuine development activities** inside the **CodeZero (`frigga.code0` / CodeZero AI IDE)** VS Code extension and record your real prompts, suggestions, independent verification, and outcomes in [docs/code0-usage-log.md](docs/code0-usage-log.md), then summarize them here:

| # | Activity | Prompt / Question | Verification | Outcome |
| :-: | :--- | :--- | :--- | :--- |
| 1 | *(Pending — complete in CodeZero)* | See `docs/code0-usage-log.md` | — | — |
| 2 | *(Pending — complete in CodeZero)* | See `docs/code0-usage-log.md` | — | — |
| 3 | *(Pending — complete in CodeZero)* | See `docs/code0-usage-log.md` | — | — |

---

## Known Limitations & Security Notes

- **No authentication / multi-user accounts:** Intentional for this single-workspace assessment scope.
- **No pagination yet:** All matching tasks are returned in one response (sufficient for small-to-medium backlogs).
- **Dependency audit findings (major-version upgrades available):**
  - `server`: `npm audit --omit=dev` flagged `2` critical advisories on `mongodb` driver pulled by `mongoose@8.9.5` (fix requires breaking upgrade to `mongoose@9.x`).
  - `client`: `npm audit --omit=dev` flagged `2` advisories (`1` moderate, `1` high) on `react-router` pulled by `react-router-dom@6.x` (fix requires breaking upgrade to `react-router-dom@7.x`).
  - *Note:* These were left on the originally requested major versions and not blindly force-upgraded. Review and test thoroughly before deploying to production.
- **Local MongoDB:** Configure `server/.env` with your MongoDB Atlas URI or local MongoDB before running `npm run dev:server`.
