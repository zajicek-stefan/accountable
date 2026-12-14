# Plan: the Accountable MVP

Builds what `docs/spec.md` describes. The repo has no app code yet, so almost every file is new.

## Files that change

**Root**
- `package.json`: npm workspace for `frontend/`; scripts `dev`, `seed`, `test`; dev dependencies `concurrently` and `@playwright/test`.
- `pyproject.toml`, `uv.lock`: Python 3.12 project with FastAPI, Uvicorn, SQLAlchemy, Pydantic and pytest.
- `.gitignore`: add the SQLite files (`*.db`).

**Backend** (`backend/`)
- `app/main.py`: FastAPI app, `/api` routes, creates and seeds the database on startup.
- `app/db.py`: engine from the `ACCOUNTABLE_DB` environment variable, the three SQLAlchemy Core tables.
- `app/schemas.py`: Pydantic input and output models, with the required-field and email rules.
- `app/dashboard.py`: the dashboard figures, as plain functions that take a date for "today".
- `app/seed.py`: sample data with dates relative to today; runnable as `python -m backend.app.seed`.
- `tests/`: pytest tests (see Proof).

**Frontend** (`frontend/`)
- `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`: Vite + React + TypeScript, `/api` proxy, Vitest config.
- `src/main.tsx`, `src/App.tsx`: router and the nav bar.
- `src/api.ts`: typed fetch functions.
- `src/format.ts`: money and date formatting.
- `src/theme.css`: brand colors, fonts (`@fontsource`), panels, buttons, badges.
- `src/pages/Dashboard.tsx`, `Organizations.tsx`, `Contacts.tsx`, `Deals.tsx`.
- `src/components/RecordTable.tsx` (TanStack Table), `AddDialog.tsx`, `Badge.tsx`, `FigureCard.tsx`, `BarChart.tsx` (Recharts).
- `src/**/*.test.ts(x)`: Vitest tests.

**End-to-end** (`e2e/`)
- `playwright.config.ts`: uses installed Chrome, starts the backend and frontend on spare ports with a test database.
- `pages.spec.ts`: the end-to-end test.

**Docs**
- `docs/STATUS.md`: how to run the app, updated after each phase.
- `docs/intent.md`: remove the leftover setup instruction on the first line.

## Order of work

**Phase 1: Backend and data** (done)
Root `package.json` and `pyproject.toml`; the tables, API, validation, dashboard figures and seed; `npm run seed`; the pytest tests.
*Done when* `uv run pytest` passes and `curl /api/dashboard` returns sensible figures.

**Phase 2: Frontend shell and tables** (done)
Vite app, theme, nav bar, the Organizations, Contacts and Deals pages with tables, badges and Add dialogs; `npm run dev` runs both halves.
*Done when* a record can be added on each page and is still there after a refresh and a restart.

**Phase 3: Dashboard** (done)
Figure cards and the two charts, matching `docs/mockups/dashboard.html`, including the extras the mockup adds (stage breakdown, deal tiles, change against last month, trend line, six-month total and average). Extend `/api/dashboard` with the per-stage deal counts and the number of deals won this month that those need.
*Done when* the page matches the mockup and its figures change after a deal is added.

**Phase 4: Tests end to end and finish**
Playwright config and test; `npm test` runs pytest, Vitest and Playwright and fails if any fails. Check every page against the brand skill; update `docs/STATUS.md`.
*Done when* `npm test` passes from a clean clone and all five success criteria in `docs/intent.md` hold.

## Risks

- **Dates and time zones**: "this month" depends on local time and the seed's relative dates. Pass "today" into the dashboard and seed functions, so tests can fix the date.
- **The mockup goes beyond the spec**: its extras need data the spec's API doesn't return. Phase 3 extends the API; keep the additions small.
- **Recharts vs the mockup**: rounded-top bars, the average line and the tooltip need Recharts customization. If a detail costs too much, keep the look close and note it.
- **Tests touching real data**: the backend, e2e servers and seed must all honor `ACCOUNTABLE_DB`, or `npm test` could overwrite the user's database.
- **Running on Windows, Mac and Linux**: npm scripts must avoid shell-specific syntax (no `VAR=x cmd`); use `concurrently` and set environment variables in config files or code.
- **Offline**: fonts come from `@fontsource`, not Google Fonts as in the mockup.
- **Playwright and Chrome**: the e2e test needs Google Chrome installed (`channel: "chrome"`); ports must not clash with a running `npm run dev`.

## Proof

**Backend unit tests (pytest)**, each on its own temporary database:
1. The dashboard figures from a fixed set of deals and a fixed "today": open deal count, open pipeline value, won this month, value per open stage, the six months in order.
2. Lost and Won deals are left out of the open figures.
3. POST for each record type rejects a missing name with 422 naming the field; a contact with a bad email is rejected.
4. Lists come back newest first, with `organization_name` filled in on contacts and deals.
5. The seed creates 10 organizations, 20 contacts and 20 deals, covers every stage and status, and has a Won deal in each of the last six months.

**Frontend unit tests (Vitest)**:
1. Money formatting: `184500` → `$184,500 USD`; short form `48500` → `$48.5k`.
2. The Add dialog shows an error under the name field when it is empty and does not call the API.
3. The badge picks the right color for each stage and status.

**End-to-end test (Playwright)**, on a freshly seeded test database:
1. Opens Dashboard, Organizations, Contacts and Deals from the nav bar and checks each shows its sample data.
2. Adds a deal in the Negotiation stage and checks it appears at the top of the Deals table, then that the open pipeline figure on the dashboard has gone up by its value.

**Manual checks** for what the tests don't cover: restart persistence, the look against the mockup and brand skill, and running with no internet connection.
