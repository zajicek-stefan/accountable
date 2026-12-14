The MVP is designed in `docs/spec.md`, with a dashboard mockup in `docs/mockups/dashboard.html` and a build plan in `docs/plan.md`.

## Done

- **Phase 1: Backend and data.** FastAPI app in `backend/app/` with the three tables (SQLAlchemy Core, SQLite), the `/api` routes for organizations, contacts, deals and the dashboard, validation (422 naming the field), and sample data with dates relative to today. 25 pytest tests in `backend/tests/`.

Not started: the frontend (phase 2), the dashboard page (phase 3), end-to-end tests (phase 4).

## Running it

Needs [uv](https://docs.astral.sh/uv/) and Node.js 24 or later.

- `npm run dev:backend` starts the API on http://localhost:8000 (try `/api/dashboard` or `/docs`). On first start it creates and seeds the database.
- `npm run seed` resets the database to the sample data.
- `npm test` runs the backend tests (for now just `uv run pytest`).

The database is `accountable.db` at the repo root, or the file named by the `ACCOUNTABLE_DB` environment variable. Tests always use a temporary database of their own.
