---
id: TASK-00019
status: finished
depends_on: [TASK-00009, TASK-00016]
---

# TASK-00019: The app knows who is signed in

## Goal

The header shows the signed-in user, private pages are closed to others, and signed-out users get a sign-in popup when they need an account.

## Read first

- `docs/001-business-needs.md`: `all-pages`, `header`, `profile (all profile pages)`, `sign-in`
- `docs/005-api-routes.md`: `POST /api/auth/sign-out`, `GET /api/me`

## Requirements

- A signed-in user sees the bell and the account icon, with their photo or a default icon.
- A signed-out user sees a "Sign in" button there instead. It opens `/sign-in`.
- "Sign out" ends the session and goes to home with the signed-out header.
- A signed-out user who opens any `/profile` page goes to `/sign-in`.
- There is one sign-in popup for the whole app. It says why an account is needed and has a button to `/sign-in`.
- Clicking the heart on a song page while signed out opens that popup.
- There is one short message at the bottom of the screen for the whole app, for success and errors. "URL copied to clipboard" uses it.
- The session is read from the database at most once per page load.
- The text comes from `i18n` in both languages.

## Out of scope

- What the heart does for signed-in users: TASK-00021.
- The notification list: TASK-00036. The settings popup: TASK-00037.

## New packages

None

## Notes

- Move the message out of `share-button.tsx`. Screen readers must still hear it (`role="status"`).
- The root layout gets the user on the server and passes it to the client components.
