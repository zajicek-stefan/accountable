// Runs every test suite in turn: backend (pytest), frontend (Vitest), end to end (Playwright).
// Every suite runs even if an earlier one fails; the exit code is 1 if any failed.
// A suite whose folder doesn't exist yet is reported as "not set up yet", not as passed.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const suites = [
  { name: "Backend unit tests (pytest)", needs: "backend/tests", command: "uv run pytest" },
  { name: "Frontend unit tests (Vitest)", needs: "frontend/package.json", command: "npm run test --workspace frontend" },
  { name: "End-to-end tests (Playwright)", needs: "e2e/playwright.config.ts", command: "npx playwright test --config e2e/playwright.config.ts" },
];

const results = [];
for (const suite of suites) {
  if (!existsSync(join(root, suite.needs))) {
    results.push({ name: suite.name, outcome: `not set up yet (no ${suite.needs})` });
    continue;
  }
  console.log(`\n=== ${suite.name}: ${suite.command}\n`);
  const run = spawnSync(suite.command, { cwd: root, stdio: "inherit", shell: true });
  const passed = run.status === 0;
  results.push({ name: suite.name, outcome: passed ? "passed" : `FAILED (exit ${run.status ?? run.signal})`, failed: !passed });
}

console.log("\n=== Summary");
for (const r of results) console.log(`${r.name}: ${r.outcome}`);
const failed = results.some((r) => r.failed);
console.log(failed ? "\nSome tests failed." : "\nAll tests that exist passed.");
process.exit(failed ? 1 : 0);
