---
id: TASK-00039
status: finished
depends_on: [TASK-00017, TASK-00037]
---

# TASK-00039: Security and Sign-in settings

## Goal

The user can change or create a password, turn on Google sign-in, and delete their account.

## Read first

- `docs/001-business-needs.md`: `settings` (Security and Sign-in tab)
- `docs/005-api-routes.md`: `POST /api/auth/change-password`, `POST /api/me/password`, `POST /api/auth/link-social`, `POST /api/auth/delete-user`
- `docs/004-db-schema.md`: `public.users`, `public.accounts`

## Requirements

- A user with a password sees the current password, the new password and the new password again. "Save" changes it.
- A user without a password sees "Sign-in method: Sign in with Google" and can create a password.
- Errors show next to the right field: wrong current password, two different new passwords, too short, leaked, too many tries.
- A user with only a password can turn on Google. The tab then shows that Google is on.
- A user can delete their account. A warning says that it cannot be recovered, and the user must confirm.
- A user with a password must type it to delete the account. A Google-only user who signed in more than a day ago is asked to sign in again first.
- Deleting removes the account, reviews, playlists, likes, follows and everything else of the user. A test proves it. The user then sees home, signed out.
- The text comes from `i18n` in both languages.

## Out of scope

- Turning Google or the password off again. The docs do not ask for it.
- Changing the email.

## New packages

None

## Notes

- `docs/001-business-needs.md` has one "Save" button for the whole popup, so the password fields use it too. Creating a password, Google and deleting have their own buttons.
- Better Auth checks if the sign-in is recent (`freshAge`, 1 day by default).
- Test with fake Google answers. The user tries the real one by hand.
- After deleting, also remove the profile picture file from R2, if there is one. A failed removal must not stop the deletion.
