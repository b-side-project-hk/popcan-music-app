---
id: TASK-00017
status: finished
depends_on: [TASK-00016]
---

# TASK-00017: Sign in with Google

## Goal

The user can create an account and sign in with Google.

## Read first

- `docs/001-business-needs.md`: `sign-in`, `sign-in/terms`, `settings` (Security and Sign-in tab)
- `docs/005-api-routes.md`: `POST /api/auth/sign-in/social`, `GET /api/auth/callback/google`, `POST /api/auth/link-social`

## Requirements

- "Continue with Google" opens Google's sign-in page.
- A new Google user gets their first and last name from Google, sees the terms page, and then home. They do not see the password or name step.
- An old Google user goes straight to home.
- A Google email that already has an account here, but no Google sign-in, goes back to `/sign-in`. A message says that this email already has an account and that they should continue with their email. The two are not joined automatically.
- A signed-in user with a password can turn on Google with `POST /api/auth/link-social`. A Google account with a different email is refused.
- A user who cancels at Google goes back to `/sign-in` with a message.
- The app still starts and email sign-in still works when the Google keys are missing.
- Tests use fake answers from Google, and cover a new user, an old user, an email that already has an account, and turning Google on.
- With the keys in `.env`, the button opens the real Google page without an `invalid_client` or `redirect_uri_mismatch` error. The report shows the result.
- The text comes from `i18n` in both languages.

## Out of scope

- The button in settings: TASK-00039.

## New packages

None

## Notes

- The user allows opening the real Google page in this task. This is an exception to the rule in the `do-task` skill. Stop at Google's page. Do not type an email or sign in.
- Google must know the address `http://localhost:3000/api/auth/callback/google`. If Google shows `redirect_uri_mismatch`, write in `manual_checks` that the user must add it in the Google Cloud console. It does not block the task.
- Set `account.accountLinking.disableImplicitLinking`, so accounts are never joined without the user asking.
- Do not save the photo from Google. The docs only take the name.
