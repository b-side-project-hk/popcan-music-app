# ADR-0001: Use endpoints after the page loads

## Status
Accepted

## Context
Pages need data when they first load. They also need it later, for search, load more, side panels and saves. We need one clear way to do each.

## Decision
Pages read their first data straight from the database, in Server Components. Everything after that calls our endpoints from the browser.

## Consequences
- Do not use Server Actions.
- Do not call our own endpoints from Server Components.
- Use plain `fetch` in the browser, or Better Auth's client for its endpoints.
- Pages and endpoints must share the same queries and permission checks, in `packages/shared`.
- Each new endpoint must be added to `docs/005-api-routes.md`.
