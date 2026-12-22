---
id: TASK-00014
status: finished
depends_on: [TASK-00013]
---

# TASK-00014: Sign-in on the server

## Goal

The server can create accounts with an email code, sign users in with a password, and reset or change passwords safely. The sign-in pages come in the next tasks.

## Read first

- `docs/001-business-needs.md`: `sign-in`, `sign-in/verify`, `settings` (Security and Sign-in tab)
- `docs/005-api-routes.md`: all endpoints that start with `/api/auth/`, except the Google ones
- `docs/004-db-schema.md`: `public.users`, `public.sessions`, `public.accounts`, `public.verifications`, `public.rate_limits`
- `docs/002-tech-stack.md`: `Backend`, `Remarks`
- `docs/adr/0005-store-rate-limits-in-database.md`

## Requirements

- Better Auth answers under `/api/auth/` and uses our own tables and column names.
- `POST /api/auth/check-email` returns `password`, `google` or `new`:
  - `password` when the user has a password, also when they have Google too
  - `google` when the user has only Google
  - `new` when there is no user, or when the user has no password and no Google yet
- A code has 6 digits, works for 10 minutes, and is stored hashed. A new code makes the old one stop working. After 5 wrong tries the code returns a 403.
- An email that already has a password or Google gets no sign-in code. The endpoint still answers 200.
- The right code creates the user and signs them in. The new account gets the language of the `language` cookie.
- The right password signs the user in. A wrong password and an unknown email give the same 401.
- Passwords have 15 to 128 characters, with no other rules. Leaked passwords are rejected.
- Passwords are hashed with Argon2id from Node.js, with a new salt each time.
- Password change and password reset work as in the docs. Both end the user's other sessions. A Google-only email gets no reset code, but the answer is still 200.
- Too many tries return a 429. The counts are in `public.rate_limits`, and this also works in development.
- Better Auth endpoints that are not in `docs/005-api-routes.md` are turned off. Nobody can create an account without a code.
- One function in `packages/shared` gives pages and endpoints the signed-in user, or nothing.
- `.env.example` lists `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL`.
- Tests cover each point above with the test database.

## Out of scope

- Google: TASK-00017.
- `/api/me` endpoints: TASK-00015.
- Pages: TASK-00016 and TASK-00018.

## New packages

- `better-auth` in `apps/web`, only if the route handler needs it there (same version as in `packages/shared`)

## Notes

- Limits: password sign-in 10 tries in 5 minutes, sending a code 5 in 10 minutes, checking a code 10 in 10 minutes, checking an email 20 in 1 minute, changing or resetting a password 5 in 10 minutes.
- Better Auth turns its rate limits on only in production. Turn them on everywhere.
- `email-otp`, `haveibeenpwned` and the Drizzle adapter are part of `better-auth`. Read their options in `packages/shared/node_modules/better-auth/dist/plugins` before you use them.
- Use `crypto.argon2` from `node:crypto`, with 19 MiB memory, 2 passes and 1 lane. Store the settings in the hash text, so they can change later.
- The leaked password check calls `api.pwnedpasswords.com`. Fake it in tests. Emails are fake in tests too.
- Better Auth has a `testUtils` plugin that makes sessions for tests. Use it only in tests.
- Put a new random `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL=http://localhost:3000` in the user's `.env`. Do not change, print or commit the other lines.
