---
id: TASK-00041
status: finished
depends_on: [TASK-00040]
---

# TASK-00041: Browser tests for the main flows

## Goal

One command tests the most important things a user does, in a real browser.

## Read first

- `docs/002-tech-stack.md`: `Testing`
- `docs/003-project-structure.md`: `Root`
- `docs/001-business-needs.md`: the sections of the flows below

## Requirements

- `pnpm test:e2e` starts the app by itself, runs the tests and stops the app.
- The tests cover:
  - a new user creates an account with an email code, password, terms and name
  - an old user signs in with a password and signs out
  - a signed-out user opens a song, and sees the sign-in popup after clicking the heart
  - a user searches for a song, likes it, and finds it in "Liked Songs"
  - a user publishes a review, edits it and deletes it
  - a user creates a playlist, adds a song, changes the order and deletes the playlist
  - a user follows a member and sees their new review on the social page
  - a user sets their profile to "Only me", and another user sees only the private message
  - a user changes the language to 繁體中文, and it stays after a reload
- The tests pass 3 times in a row, and can run again without seeding first.
- The tests never send a real email and never open Google or R2.
- `pnpm test` does not run these tests.

## Out of scope

- Running the tests on GitHub: part of deployment, later.

## New packages

- `@playwright/test` in the repo root

## Notes

- Put the tests in `e2e/`, and use a separate test database, not the dev database. Give it the few songs and users the tests need.
- Start the app with an empty `RESEND_API_KEY`, so emails are printed in the terminal. Read the code from there.
- All tests come from the same address, so they can reach the sign-in limits. Empty `public.rate_limits` before each test.
- Fix small bugs you find, and list them in the report. If a bug is big, report `blocked`.
