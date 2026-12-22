---
id: TASK-00018
status: finished
depends_on: [TASK-00016]
---

# TASK-00018: Reset a forgotten password

## Goal

A user who forgot their password can set a new one with a code from their email.

## Read first

- `docs/001-business-needs.md`: `sign-in`, `sign-in/verify`
- `docs/005-api-routes.md`: `POST /api/auth/email-otp/request-password-reset`, `POST /api/auth/email-otp/reset-password`

## Requirements

- The password box on `/sign-in` has a "Forgot password?" link. It sends a code and opens `/sign-in/reset`.
- The user types the 6-digit code and a new password. After that they are signed in and go to home.
- The old password does not work any more, and other devices are signed out.
- The page shows clear errors for a wrong code, an old code, too many tries, and a password that is too short or leaked.
- "Resend" works again after 30 seconds. "Back" goes to `/sign-in`.
- The page without an email goes back to `/sign-in`.
- The text comes from `i18n` in both languages.

## Out of scope

- Changing a password in settings: TASK-00039.

## New packages

None

## Notes

- The server part exists since TASK-00014. After the reset, sign in with the new password through `POST /api/auth/sign-in/email`.
- Use the same code boxes and password field as `/sign-in/verify`.
- Start the app with `RESEND_API_KEY=` (empty) to see the code in the terminal. Do not send real emails.
