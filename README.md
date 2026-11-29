# Personal Finance Manager

A personal finance application with a React/Vite frontend and a Spring Boot backend backed by PostgreSQL.

New to the codebase? Start with the [simple project and interview guide](./PROJECT-GUIDE.md).

## Project Structure

```text
Personal-Finance-Manager/
|-- backend/       Spring Boot REST API and Maven project
|-- frontend/      React/Vite web application and npm project
|-- .gitignore     Repository-wide Git ignore rules
|-- PROJECT-GUIDE.md
|                  Architecture and interview guide
`-- README.md      Project setup and usage guide
```

## Requirements

Install these tools before running the project:

- Java 17 or newer
- Maven 3.9 or newer (or use the Maven Wrapper included in `backend/`)
- Node.js 20 or newer
- npm 10 or newer
- PostgreSQL 14 or newer
- Git

The dependency manifests are kept with each application:

- Frontend dependencies: `frontend/package.json`
- Backend dependencies: `backend/pom.xml`

There is no `requirements.txt` because this project does not use Python.

## Features

- Account registration, login, and logout with user-owned finance records.
- Dashboard summary cards plus compact doughnut charts for expenses by category, income by source, and current investment value by type.
- Expense and income date filters: today, yesterday, last 7 days, current/previous month, current/previous year, and a custom range. Both pages default to the current month.
- Add multiple expenses in one submission, with quick amount buttons in the expense form.
- Future dates are blocked by the frontend and validated by the backend for expenses, income, and investments.
- Investments for Gold, Fixed Deposit, and Shares, with type-specific details, calculations, portfolio filtering, and sortable tables.
- Light and dark themes, with the selected appearance remembered in the browser.

## Database Setup

1. Start PostgreSQL.
2. Create a database named `personal_finance`.

Using `psql`:

```sql
CREATE DATABASE personal_finance;
```

The current backend defaults are configured in `backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/personal_finance
spring.datasource.username=postgres
spring.datasource.password=password
```

Change the username, password, host, port, or database name if your PostgreSQL installation uses different values. Hibernate is configured with `ddl-auto=update`, so the required tables are created or updated when the backend starts.

## Run the Backend

Open PowerShell in the repository root:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

The API starts at:

```text
http://localhost:8080
```

To build and test the backend:

```powershell
cd backend
.\mvnw.cmd clean test
.\mvnw.cmd clean package
```

## Run the Frontend

Open a second PowerShell window in the repository root:

```powershell
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite, normally:

```text
http://localhost:5173
```

The frontend sends API requests to `http://localhost:8080/api`. Start the backend before using dashboard, expense, income, or investment features.

## Accounts and Authentication

- Visit `/register` to create an account. Passwords must be at least 12 characters.
- Sign in at `/login`; the dashboard and finance pages require an authenticated session.
- The backend stores BCrypt password hashes and uses server-side sessions in HttpOnly cookies. Mutating API requests also use CSRF protection.
- Each newly created income, expense, and investment record belongs to the signed-in account. Accounts cannot read or change another account's records.
- Existing records created before authentication have no owner. They remain unassigned and are not displayed to newly registered accounts.

## Expense, Income, and Investment Features

- Expense and income history can be filtered by today, yesterday, the last 7 days, the current or previous month, the current or previous year, or a custom date range. Current month is selected when either screen opens.
- Add several expenses in one submission; each row can have its own amount, category, description, date, and payment method. The backend validates the entire batch before saving it in a transaction. The form also includes quick-add amount buttons.
- Expense, income, and investment dates cannot be later than today. The forms limit date selection and the backend validates API requests as well.
- Investment records store shared fields in `investments` and keep type-only fields in the linked `gold_details`, `fd_details`, or `share_details` tables. New investments use Gold, Fixed Deposit, or Shares forms. Each account can maintain its own gold rate; gold values recalculate when that rate changes. Fixed Deposit estimates use quarterly compounding, and the estimated maturity amount can be overridden.
- Existing investments of older types remain visible and editable for compatibility, but new investments can only use the three supported types.
- On startup, existing Gold, FD, and Share detail values are copied from the old investment columns into their new detail tables where the required source values exist. The old database columns are left untouched to avoid destructive schema changes.
- The Dashboard summary cards show totals across all saved records, not just the current month. Its doughnut charts group all recorded expenses by category, income by source, and current investment value by investment type.
- The signed-in finance workspace includes a light/dark appearance toggle. It follows the operating-system preference until changed and remembers the selection in the browser.

For production, serve the frontend and backend over HTTPS, set `SESSION_COOKIE_SECURE=true`, and set `APP_CORS_ALLOWED_ORIGINS` to the exact frontend origin or comma-separated allowed origins. Do not use wildcard origins with credentialed requests.

To check and build the frontend:

```powershell
cd frontend
npm run lint
npm run build
```

## Git workflow

This is an existing Git repository. Before making a commit, review the worktree and stage only the files you intend to include:

```powershell
git status --short
git diff --check
git diff
git add .gitignore README.md PROJECT-GUIDE.md frontend/README.md
git diff --cached
git commit -m "Update project documentation"
```

Do not use the example `git add` command blindly if you changed other files; review and stage the appropriate paths. Do not commit credentials, local environment files, build output, or unrelated worktree changes. If you want to publish a commit, push the branch you are currently working on:

```powershell
git push origin $(git branch --show-current)
```

The root `.gitignore` excludes frontend dependencies and build output, Maven build output, IDE files (including workspace-local VS Code settings), environment files, and common operating-system artifacts.

## Troubleshooting

- **Database connection failed:** Confirm PostgreSQL is running, the `personal_finance` database exists, and the credentials in `application.properties` are correct.
- **Frontend API errors:** Confirm the backend is running on port `8080`.
- **Port already in use:** Stop the process using the port or change the relevant application configuration.
- **Maven command not found:** Use `backend\\mvnw.cmd` on Windows instead of a globally installed Maven command.
