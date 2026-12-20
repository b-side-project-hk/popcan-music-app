# Development Work Log

## Rules

1. Append new entries; never modify previous entries.
2. Create one entry for every task execution attempt.
3. Include the GitHub issue and pull request links.
4. Record actual verification results, not assumed results.
5. Record commit hashes and branch names.
6. Record failures and blockers honestly.
7. Do not include secrets, credentials, or sensitive data.
8. Keep entries concise and link to detailed execution reports.
9. Record timestamps in ISO 8601 format with timezone.
10. The orchestrator should record execution metadata wherever
    possible, rather than relying exclusively on Claude's report.

---

# Execution History

New entries are appended below.

Here is a sample:
## [2026-12-19T20:00:00+01:00] TASK-00025 / Attempt 1

### Execution
- Task: TASK-00025
- Attempt: 1
- Session ID: session-example-001
- Started: 2026-12-19T19:00:00+01:00
- Finished: 2026-12-19T20:00:00+01:00

### Result
- Status: FAILED
- Reason: Integration tests failed.

### Implementation summary
- Implemented user profile API.
- Added request validation.
- Added integration tests.

### Decisions made (different from the plan)
- Used one `PATCH /api/me` for name, profile and settings, not one endpoint each. Reason: matches `docs/005-api-routes.md`.
- Rejected unknown fields with a 400 instead of ignoring them. Reason: the docs do not cover this, and a typo should not look like a successful save.

### Verification
| Check | Result |
|---|---|
| Lint | PASS |
| Typecheck | PASS |
| Unit tests | PASS |
| Build | NOT RUN |

### Git
- Branch: feat/TASK-00025-profile
- Commit(s): def456
- Pull request: None
- Merge: No

### Blockers
Integration test failed due to incorrect database transaction handling.

---

## [2026-12-20T21:13:40+01:00] TASK-00001 / Attempt 1

### Execution
- Task: TASK-00001
- Attempt: 1
- Session ID: d811ff3e-8def-493a-9e98-36fad439936d
- Started: 2026-12-20T21:08:52+01:00
- Finished: 2026-12-20T21:13:40+01:00
- Estimated cost: 1.46 USD

### Result
- Status: FINISHED
- Reason: All checks passed.

### Implementation summary
- Formatted all 86 files with Prettier, in their own commit (26c5a96). After the last commit, `pnpm format --force` changes no tracked files.
- Fixed the lint warning in `apps/web/app/profile/reviews/review-tabs.tsx`. The list is now sorted directly, without `useMemo`, and sorts the same way as before. `pnpm lint` shows no errors and no warnings.
- Added `pnpm test` (root `turbo test`, with `"cache": false` in `turbo.json`) and a `vitest run` script in `packages/shared` and `apps/web`. Added `vitest ^5.1.2` to `apps/web`, the same version as in `packages/shared`.
- Added `apps/web/vitest.config.ts`. It reads the tsconfig paths, so tests can import `@/...` and `@workspace/shared/...`, and it compiles JSX.
- Added tests: `packages/shared/src/__tests__/mock-data.test.ts` checks `getSongById`. `apps/web/__tests__/member-avatar.test.tsx` renders `MemberAvatar` with `react-dom/server` in Node and imports from both `@/` and `@workspace/shared`.
- Tried a broken test in each package by hand. `pnpm test` exited with 1 each time. I undid the changes and it passed again.
- `pnpm format --force`, `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` all pass. The reviews page opened in a browser: the tabs switch, the Draft tab shows its empty message, and the console has no errors. The task-reviewer found no problems.

### Decisions made (different from the plan)
- The web Vitest config uses Vite's own `resolve.tsconfigPaths` instead of the `vite-tsconfig-paths` plugin from the Next.js guide, so no extra package is needed. It also sets `oxc.jsx.runtime: "automatic"`, because the Next.js tsconfig leaves JSX for Next.js to compile.
- The web test renders a real component with `react-dom/server`, which is already a dependency. There is no testing library, as the task asked.
- The shared test imports `@workspace/shared/mock-data` instead of `../mock-data`. Under NodeNext, tsc rejects a relative import without a file extension.
- I checked the page with `next start` instead of `next dev`. `next dev` crashed at startup with a Turbopack internal panic, which this change did not cause.
- Commits have no Claude co-author line, because the user's memory asks for that.

### To try by hand with real services
- Optional: run `pnpm dev` in `apps/web`. During this run, Turbopack panicked at startup (turbo-tasks internal error). It may be a local Node version issue: the shell Node is v23, while the engines field wants 26.

### Verification
| Check | Result |
|---|---|
| Docs-unchanged | PASS |
| Install | PASS |
| Format | PASS |
| Lint | PASS |
| Typecheck | PASS |
| Tests | PASS |
| ETL | NOT RUN |
| Build | PASS |
| Committed | PASS |

### Git
- Branch: feat/TASK-00001-format-and-tests
- Commit(s): 26c5a96 8b7d4ff
- Pull request: None
- Merge: Yes, into agent/build

### Blockers
None

---


## [2026-12-20T21:33:54+01:00] TASK-00002 / Attempt 2

### Execution
- Task: TASK-00002
- Attempt: 2
- Session ID: ba9f070b-91fd-4fed-aba2-908c6241afda
- Started: 2026-12-20T21:29:12+01:00
- Finished: 2026-12-20T21:33:54+01:00
- Estimated cost: 0.71 USD
- Review: off

### Result
- Status: FINISHED
- Reason: All checks passed.

### Implementation summary
- `docker compose up -d --wait` starts Postgres 18 on port 5434. It creates `popcan` and `popcan_test`, and data stays in a volume.
- `packages/shared/src/db/schema.ts` defines all 31 tables, with the first migration in `packages/shared/drizzle`. A comparison with `docs/004-db-schema.md` showed 211 columns in both and no differences.
- Added `pnpm db:generate` and `pnpm db:migrate`. `pnpm test` now starts the database first and runs one package at a time.
- The root `.env` is loaded in `next.config.ts`, `drizzle.config.ts` and both Vitest configs. `.env.example` lists `DATABASE_URL` and `TEST_DATABASE_URL`.
- 30 tests pass in `packages/shared` (28 of them for the database) and 1 in `apps/web`. Format, lint, type checks and build pass.
- On a throwaway database: a second migrate changed nothing, a row survived removing and restarting the container, tests and build passed with the database stopped, and tests left the dev rows unchanged. `pnpm db:generate` reported no changes.
- Not run: ETL checks (`apps/etl` has no `pyproject.toml`) and a browser check (no page changed). The review was off.

### Decisions made (different from the plan)
- I reused the code from attempt 1 (branch `feat/TASK-00002-dev-database`, commit c047d49) and checked it again. I kept its migration files unchanged, so a dev database it had already migrated still matches.
- Changed from attempt 1: the database only listens on 127.0.0.1, because its password is public. Other computers on your network cannot connect.
- Changed from attempt 1: `turbo.json` keeps its old layout and only gains `globalEnv` for the two database URLs. The visibility test now also covers reviews and drafts.
- `.env` already had both database keys, with the same values as `.env.example`, so I did not change it.
- The commit has no Claude co-author line, because your saved preference asks for that.
- The `sing-k-bird-db-1` container was already running when I started, probably from attempt 1. `pnpm test` recreated it with the new port setting, and I stopped it at the end. The data volume is kept.

### To try by hand with real services
- No external services or keys are needed.
- Optional: run `docker compose up -d --wait`, then `pnpm db:migrate`. The keys `DATABASE_URL` and `TEST_DATABASE_URL` are already in your `.env`.

### Verification
| Check | Result |
|---|---|
| Docs-unchanged | PASS |
| Install | PASS |
| Format | PASS |
| Lint | PASS |
| Typecheck | PASS |
| Tests | PASS |
| ETL | NOT RUN |
| Build | PASS |
| Committed | PASS |

### Git
- Branch: feat/TASK-00002-dev-database-attempt-2
- Commit(s) on the branch: ede5ff5
- Pull request: None
- Merge: Yes, as one commit on agent/build

### Blockers
None

---
