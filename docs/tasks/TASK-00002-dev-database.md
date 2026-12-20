---
id: TASK-00002
status: in_progress
depends_on: [TASK-00001]
---

# TASK-00002: Local database with all tables

## Goal

One command starts a local Postgres, and one command creates every table from the docs. Tests get their own database. All later tasks read and save data here.

## Read first

- `docs/004-db-schema.md`: the whole file
- `docs/002-tech-stack.md`: `DB`, `Local development`
- `docs/adr/0003-let-drizzle-own-all-tables.md`
- `docs/adr/0004-leave-out-two-foreign-keys.md`

## Requirements

- `docker compose up -d --wait` starts Postgres 18 on port 5434. The data is still there after a restart.
- `packages/shared/src/db/schema.ts` defines every table in `docs/004-db-schema.md`, with the same columns, types, required fields, defaults, primary keys, foreign keys and unique values.
- `pnpm db:migrate` creates all tables in an empty database. Running it again changes nothing.
- `pnpm db:generate` makes a migration file after a schema change. It reports no changes when there are none.
- The database rejects these rows, and tests prove it:
  - a like, listen, review or draft with no song and no album, or with both
  - a recent search without exactly one song, album, artist or playlist
  - a second like, listen, review or draft by one user for the same song or album
  - a rating below 1, above 5 or not in half steps
  - an unknown visibility, gender, language or notification type
  - a user who follows or blocks themselves
- Deleting a user deletes all their rows in other tables. A test proves it.
- `pnpm test` works when the database container is stopped, because it starts the container first. It never changes rows in the dev database.
- `pnpm build` passes while the database is stopped.
- `.env.example` lists `DATABASE_URL` and `TEST_DATABASE_URL` with working local values.

## Out of scope

- Filling the tables: TASK-00003 and TASK-00020.
- Queries for pages: each page's own task.

## New packages

None. `drizzle-orm`, `drizzle-kit` and `pg` are already in `packages/shared`.

## Notes

- Use the `postgres:18` image. Version 18 keeps its data in `/var/lib/postgresql`, not in `/var/lib/postgresql/data`. A volume on the old path loses the data.
- Use port 5434, because other projects on this computer use 5432 and 5433. Name the databases `popcan` and `popcan_test`.
- There is one `.env`, in the repo root. Next.js only reads `.env` from `apps/web`, and Turborepo hides variables it does not know. So load the root file inside `next.config.ts`, `drizzle.config.ts` and the Vitest config with Node's own `process.loadEnvFile`. Skip it when the file does not exist.
- Add the missing keys to the user's `.env`. Do not change, print or commit the lines that are already there.
- `pnpm test` can be `docker compose up -d --wait && turbo test --concurrency=1`. Both packages share one test database, so they must not run at the same time. Set `fileParallelism: false` in Vitest for the same reason.
- Use identity columns "by default", not "always". The seed keeps the old song IDs.
- `packages/shared` uses `NodeNext`, so relative imports end in `.js`, as in `mock-data.ts`. Add each new folder to `exports` in its `package.json`.
