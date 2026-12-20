# ADR-0003: Let Drizzle own all tables

## Status
Accepted

## Context
The web app (TypeScript) and the data pipeline (Python) use the same database. If both could change tables, their changes could clash.

## Decision
Drizzle defines every table, including the data pipeline's tables.

## Consequences
- Define all tables in `packages/shared/src/db/schema.ts`.
- Keep all migrations in `packages/shared/drizzle`.
- Python can read and write rows. It must never create or change tables.
- If the pipeline needs a new column, add it in Drizzle first.
