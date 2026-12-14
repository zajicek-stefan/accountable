The MVP is designed in `docs/spec.md`, with a dashboard mockup in `docs/mockups/dashboard.html` and a build plan in `docs/plan.md`.

## Done

- **Phase 1: Backend and data.** FastAPI app in `backend/app/` with the three tables (SQLAlchemy Core, SQLite), the `/api` routes for organizations, contacts, deals and the dashboard, validation (422 naming the field), and sample data with dates relative to today.
- **Phase 2: Frontend shell and tables.** React + Vite + TypeScript app in `frontend/`: nav bar, Organizations, Contacts and Deals pages with TanStack tables, colored badges and Add dialogs (errors under the field, Escape or Cancel closes).
- **Phase 3: Dashboard.** Figure cards and two Recharts bar charts following `docs/mockups/dashboard.html`, including the stage strip, deal tiles, change against last month, trend line, and six-month total and average. `/api/dashboard` also returns per-stage deal counts and the number of deals won this month.

Not started: phase 4 (Playwright end-to-end test, final brand check).

## Running it

Needs [uv](https://docs.astral.sh/uv/) and Node.js 24 or later. Run `npm install` once after cloning.

- `npm run dev` starts the backend (port 8000) and the frontend together. Open **http://localhost:5173** for the app. Port 8000 is only the API; its root redirects to the API docs.
- `npm run dev:backend` starts only the API.
- `npm run seed` resets the database to the sample data.
- `npm test` runs every test suite (pytest, Vitest, Playwright) through `scripts/test.mjs` and fails if any fails. The Playwright suite comes in phase 4 and shows as "not set up yet" until then.

The database is `accountable.db` at the repo root, or the file named by the `ACCOUNTABLE_DB` environment variable. Tests always use a temporary database of their own.
