# ADR-0005: Store rate limits in the database

## Status
Accepted

## Context
We limit how many times someone can try a password or ask for an email code. Vercel runs several copies of our server, and they do not share memory. If each copy kept its own count, people could get extra tries.

## Decision
Store Better Auth's rate limits in the database, in `public.rate_limits`.

## Consequences
- All server copies use the same count.
- Do not keep rate limits in server memory.
- Each limited request needs extra database work.
