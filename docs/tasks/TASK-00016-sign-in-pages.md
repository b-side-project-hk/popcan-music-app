---
id: TASK-00016
status: finished
depends_on: [TASK-00006, TASK-00015]
---

# TASK-00016: Sign-in pages with email

## Goal

A new user can create an account with their email, and an old user can sign in with their password.

## Read first

- `docs/001-business-needs.md`: `sign-in`, `sign-in/verify`, `sign-in/terms`, `sign-in/name`, `settings` (Preference tab)
- `docs/005-api-routes.md`: `POST /api/auth/check-email`, `POST /api/auth/email-otp/send-verification-otp`, `POST /api/auth/sign-in/email-otp`, `POST /api/auth/sign-in/email`, `POST /api/me/password`, `POST /api/me/terms`, `PATCH /api/me`

## Requirements

- A new email goes through the code, a new password, the terms and the name, and then to home.
- An old email with a password shows a password box below the email. The right password goes to home. A wrong one shows an error.
- An email with only Google shows a message to click "Continue with Google".
- The code page shows the user's email and "Back". It shows different errors for a wrong code, an old code and too many tries. "Resend" works again after 30 seconds.
- The code page without an email goes back to `/sign-in`. The email is never in the link.
- The password step shows clear errors for a password that is too short or leaked.
- The terms page opens the Terms of Service and the Privacy Policy in popups. "Accept and Continue" works only after ticking the box.
- The name page does not accept empty names, names with only spaces, or more than 50 letters.
- A signed-in user with a missing step (password, terms or name) is sent to that step when they open any other page.
- A signed-in user with no missing step who opens `/sign-in` goes to home.
- The user can switch between English and 繁體中文 on all sign-in pages. The choice stays after a reload.
- All text on these pages comes from `i18n` in both languages. The browser can still fill in the email, code, password and name.

## Out of scope

- Google: TASK-00017. Forgotten password: TASK-00018. The header: TASK-00019.

## New packages

- `better-auth` in `apps/web` for its browser client (same version as in `packages/shared`)

## Notes

- The password step is the second step on `/sign-in/verify`, as in the docs. There is no new page for it. A signed-in user without a password and without Google sees this step there.
- Keep the email in `sessionStorage` between the two pages.
- Write a short first draft of the Terms of Service and Privacy Policy in both languages, in `packages/shared/src/legal`. Say in the report that the team must review it. Do not invent a company name or address.
- A Google user may have no last name. Only a missing first name counts as a missing name step.
- To get the code while testing, start the app with `RESEND_API_KEY=` (empty). The code is then printed in the terminal. Do not send real emails.
