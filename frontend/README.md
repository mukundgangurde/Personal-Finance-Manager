# Personal Finance Manager — Frontend

The frontend is a React application built with Vite. It provides the public landing page and account screens, and the authenticated dashboard and finance pages. The backend and PostgreSQL setup instructions are in the [root README](../README.md); the [project guide](../PROJECT-GUIDE.md) explains how the application is organized.

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- The Spring Boot backend running at `http://localhost:8080` for account and finance data

## Run locally

The optional `frontend/.env` configures the backend API URL. Copy `.env.example` to `.env` if you need to change it; Vite loads it automatically. The default is `http://localhost:8080/api`.

```dotenv
VITE_API_URL=http://localhost:8080/api
```

From PowerShell:

```powershell
cd "D:\MRG Projects\Personal-Finance-Manager\frontend"
npm.cmd install
npm.cmd run dev
```

Open the URL Vite prints, normally `http://localhost:5173`. Keep the hostname consistent between frontend and backend; `localhost` and `127.0.0.1` are different browser origins.

## Available scripts

| Command | Purpose |
|---|---|
| `npm.cmd run dev` | Start the Vite development server. |
| `npm.cmd run lint` | Run ESLint against the frontend source. |
| `npm.cmd run build` | Create the production build in `dist/`. |
| `npm.cmd run preview` | Preview the production build locally. |

Use `npm` instead of `npm.cmd` on macOS and Linux.

## Frontend structure

- `src/App.jsx` defines routes and authentication requirements.
- `src/pages/` contains the landing, authentication, dashboard, expense, income, and investment screens.
- `src/components/` contains shared navigation, forms, date filters, and icons.
- `src/context/` contains authentication and theme state.
- `src/services/api.js` is the shared HTTP client for the backend API.
- `src/utils/` contains shared frontend helpers such as date filtering.
- `src/App.css` and `src/index.css` contain application and shared styles.

The Dashboard uses Recharts for doughnut breakdowns of expenses by category, income by source, and current investment value by type. Expense and income date filters are applied to their respective screens; the dashboard totals and charts include all saved records.
