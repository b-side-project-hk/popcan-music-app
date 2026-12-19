# ADR-0002: Keep backend code in the shared package

## Status
Accepted

## Context
Only the web app uses our backend code today. A mobile app may come later, and it could need the same code.

## Decision
Put shared backend code in `packages/shared`. This covers the database, auth, email, Zod schemas and app text (i18n).

## Consequences
- Do not move this code into `apps/web`, even if only the web app uses it now.
- Put new general business logic in `packages/shared`.
- Keep helpers that only the web app needs in `apps/web/lib`.
- There is no separate API app. Endpoints stay in `apps/web/app/api`.
