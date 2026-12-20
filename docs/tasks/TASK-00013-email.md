---
id: TASK-00013
status: finished
depends_on: [TASK-00002, TASK-00004]
---

# TASK-00013: Send emails with a 6-digit code

## Goal

The app can email a 6-digit code for a new account and for a forgotten password. The sign-in tasks use it.

## Read first

- `docs/002-tech-stack.md`: `Backend`
- `docs/003-project-structure.md`: `packages/shared`
- `docs/001-business-needs.md`: `sign-in/verify`

## Requirements

- One function in `packages/shared/src/email` sends a code email. The caller gives the email address, the code, the reason (new account or password reset) and the language.
- The email shows the code clearly and says that it stops working after 10 minutes. It has an HTML and a plain text version.
- The subject and text come from `i18n` in both languages.
- Without `RESEND_API_KEY`, the email text is printed in the server terminal and nothing is sent. In production, a missing key is an error.
- When Resend returns an error, the function fails. The error log never shows the code or the key.
- Tests use a fake Resend, and cover both languages, both reasons and a Resend error.
- `.env.example` lists `EMAIL_FROM`.
- One real email to `delivered@resend.dev` is sent with the key in `.env`. The report says if Resend accepted it.

## Out of scope

- Making and checking codes: TASK-00014.
- Any other email. Notifications are in the app only.

## New packages

None. `resend` and `react-email` are already in `packages/shared`.

## Notes

- The user allows one real call to Resend in this task. This is an exception to the rule in the `do-task` skill. `delivered@resend.dev` is Resend's own test address. Do not send to any other address.
- If Resend refuses the email, write the reason in `manual_checks`. It does not block the task.
- Use `PopCan <onboarding@resend.dev>` as `EMAIL_FROM` for now, because there is no domain yet. With this sender, Resend only delivers to the account owner's own address and to its test addresses.
- Use a React Email template in `packages/shared/src/email/templates`.
