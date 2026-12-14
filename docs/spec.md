# Spec: the Accountable MVP

## Concerns

1. **`docs/intent.md` still starts with a setup instruction** ("Replace everything in docs/intent.md with the text below… ask me about anything unclear"). That step looks unfinished: the line should be removed, and no clarifying answers were recorded. This spec fills the gaps with the assumptions below.
2. **Sample dates must be relative to today.** "Deals won in each of the last six months" only stays true if the seed builds dates from the current date, not fixed ones. The seed does that.
3. **"This month" and "last six months"** are calendar months in the computer's local time, based on a Won deal's close date.
4. **Required fields are not stated.** Assumed: every record needs a name; a contact needs a valid email; a deal needs a value of 0 or more and a close date. Industry, website and a contact's organization are optional.
5. **Lost deals** count towards nothing on the dashboard. "Open" means New, Qualified, Proposal or Negotiation.

## Requirements

### Records

| Record | Fields |
|---|---|
| Organization | name*, industry, website |
| Contact | name*, email*, organization (optional link), status* (Lead, Qualified, Customer) |
| Deal | name*, organization* (link), stage* (New, Qualified, Proposal, Negotiation, Won, Lost), value* (whole US dollars), close date* |

Every record also has an `id` and a `created_at`, used to list newest first. \* = required.

### Pages

A top navigation bar with the Accountable wordmark and four links: Dashboard (the landing page, `/`), Organizations, Contacts, Deals. The current page's link is highlighted.

- **Dashboard**
  - Three figures: open deals (count), open pipeline (sum of open deal values, e.g. `$184,500 USD`), revenue won this month.
  - Bar chart: open pipeline value by stage, one bar for each of the four open stages.
  - Bar chart: revenue won in each of the last six calendar months, oldest on the left, including the current month.
- **Organizations, Contacts, Deals**: a page title, an Add button and a table of all records, newest first. Links to other records show the name (a contact's organization, a deal's organization). Contact status and deal stage show as small colored badges.
- **Add form**: the Add button opens a modal dialog with the record's fields. Organization fields are dropdowns of existing organizations; status and stage are dropdowns. Save adds the record, closes the dialog and puts the new row at the top of the table. Errors show under the field. Cancel or Escape closes it.

### Out of scope

Editing, deleting, record pages, search, sorting, filters, a pipeline board, activities, sign-in, dark mode and phone layouts.

### Sample data

`npm run seed` (and the first start, on a new database) creates 10 organizations, 20 contacts across all three statuses and 20 deals across all six stages, with at least one Won deal closed in each of the last six months, including this one.

## Design

### Architecture

```
frontend/ (React + Vite + TS)  --fetch /api/*-->  backend/ (FastAPI)  -->  SQLite file
```

- **Backend** (`backend/`): FastAPI app, SQLAlchemy Core tables, Pydantic models for input and output. The database path comes from an environment variable, so tests use their own file. On startup it creates the tables and seeds them if the database is new.
- **API**
  - `GET /api/organizations`, `POST /api/organizations`
  - `GET /api/contacts`, `POST /api/contacts` (responses include `organization_name`)
  - `GET /api/deals`, `POST /api/deals` (responses include `organization_name`)
  - `GET /api/dashboard` returns `{ open_deal_count, open_pipeline_value, won_this_month, pipeline_by_stage: [{stage, value}], won_by_month: [{month, value}] }`
  - Validation errors return 422 with the field names, which the form shows.
- **Frontend** (`frontend/`): React Router for the four pages, TanStack Table for the tables, Recharts for the charts, a native `<dialog>` for the Add form. Vite proxies `/api` to the backend in development. Fonts are bundled through `@fontsource` packages, so nothing loads from the internet.
- **Scripts** (root `package.json`): `dev` runs backend and frontend together with `concurrently`; `seed` runs the backend seed command; `test` runs pytest, Vitest and Playwright in turn.

### Look

Follows the brand skill (`.claude/skills/brand/SKILL.md`), light mode only, for screens 1280 px wide and up.

- **Type**: Instrument Sans for headings, labels and body. JetBrains Mono for money, dates and figures. Instrument Serif only for the short tagline under the wordmark.
- **Surfaces**: page background `#F0F4F5`; white panels with rounded corners (12 px) and no outline or one-edge borders. The nav bar is a white panel, not a line across the page.
- **Ink**: Midnight `#073B4C` for text. Sea Green and Marigold are never used for small text on white; a darker shade is used where they label things.
- **Buttons**: primary (Add, Save) is Sea Green with Midnight text; secondary (Cancel) is white with Midnight text.
- **Dashboard**: three figure cards in a row, then the two charts side by side in panels. Pipeline bars by stage use Sea Green, Marigold, Coral, Cerulean in stage order. Revenue-won bars use Sea Green. No gradients.
- **Dashboard mockup**: the dashboard follows the mockup in `docs/mockups/dashboard.html`. Where it differs from this spec, the mockup wins.
- **Badges**: Deal stages New, Qualified, Proposal, Negotiation use the same four colors as the chart; Won is Sea Green, Lost is Raspberry with white text. Contact status: Lead Marigold, Qualified Cerulean (white text), Customer Sea Green.
- **Money**: always with its currency, e.g. `$12,000 USD`; chart axes use short forms such as `$12k`.
- **Copy**: short, plain labels ("Add deal", "Open pipeline", "Won this month"), no exclamation marks. Empty tables say "No deals yet."

### Tests

- **Backend (pytest)**: dashboard figures from a known set of deals; POST validation rejects a missing name; records list newest first.
- **Frontend (Vitest)**: money formatting; the Add form shows an error for an empty name.
- **End-to-end (Playwright, installed Chrome)**: starts the app on a test database, opens each of the four pages and checks each shows its data.
