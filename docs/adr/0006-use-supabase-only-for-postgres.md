# ADR-0006: Use Supabase only for Postgres

## Status
Accepted

## Context
We need a free place to host our Postgres database. Supabase does this, but it also offers a Data API, sign-in and file storage. We already have other tools for those jobs.

## Decision
Use Supabase only to host Postgres. Turn its Data API off.

## Consequences
- Only Drizzle and the data pipeline connect to the database.
- Do not use the Supabase client to read or write data.
- Use Better Auth for sign-in and Cloudflare R2 for files.
- Our own code must do all permission checks.
