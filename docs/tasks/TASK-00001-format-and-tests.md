---
id: TASK-00001
status: in_progress
depends_on: []
---

# TASK-00001: Format all code and set up tests

## Goal

All code is formatted, and `pnpm test` runs Vitest. The task runner repeats `pnpm format` and `pnpm test` after every task, but today 86 files are not formatted and there is no test command.

## Read first

- `docs/003-project-structure.md`: `apps/web`, `packages/shared`
- `docs/006-code-styles.md`: `TypeScript`

## Requirements

- `pnpm format --force` changes no files after the last commit.
- `pnpm lint` shows no errors and no warnings. Today it warns about `apps/web/app/profile/reviews/review-tabs.tsx` line 26.
- `pnpm test` in the repo root runs the Vitest tests of `packages/shared` and `apps/web`, and they pass.
- `pnpm test` fails when one test fails. Try this once by hand, then undo it.
- Tests in `apps/web` can import `@/...` and `@workspace/shared/...`.
- Both packages have one small test of real code that exists today, e.g. `getSongById`.
- `pnpm build` passes.

## Out of scope

- Tests that use the database: TASK-00002.
- Playwright tests: TASK-00041.

## New packages

- `vitest` in `apps/web` (same version as in `packages/shared`)

## Notes

- Commit the formatting first, on its own. The other changes are then easy to read.
- Add `test` to `turbo.json` with `"cache": false`. Later tests use a database, so an old cached result would be wrong.
- Tests go in `packages/shared/src/__tests__` and `apps/web/__tests__`. They run in Node. Do not add a library for testing components.
- Next.js has a Vitest guide in `apps/web/node_modules/next/dist/docs/01-app/02-guides/testing`.
