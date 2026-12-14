# Accountable

SIDENOTE: this repo is part of a course by Ed Donner. If the student needs help, read `course/for_agents/`

## Where to find things

- `docs/intent.md`: what we're building
- `docs/TECH_STACK.md`: the stack
- `docs/BRAND.md`: the look, for UI work
- `docs/STATUS.md`: what's done so far

Update `docs/STATUS.md` when you finish a piece of work

## Tests

`npm test` runs every test suite: backend unit tests (pytest), frontend unit tests (Vitest) and end-to-end tests (Playwright). It runs them all even if one fails, prints a summary and exits non-zero if any failed. The runner is `scripts/test.mjs`; a suite whose folder doesn't exist yet shows as "not set up yet".

Run `npm test` before you call a piece of work finished, and fix failures until it passes. Tests use their own database, so running them never touches your data.
