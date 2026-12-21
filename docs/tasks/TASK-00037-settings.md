---
id: TASK-00037
status: finished
depends_on: [TASK-00034, TASK-00036]
---

# TASK-00037: Settings popup

## Goal

The user can change their profile, language, privacy and notification settings.

## Read first

- `docs/001-business-needs.md`: `settings`, without "Security and Sign-in tab"
- `docs/005-api-routes.md`: `GET /api/me`, `PATCH /api/me`

## Requirements

- The popup opens from the account menu and the profile sidebar, with the user's saved values.
- It has the tabs "Profile", "Security and Sign-in", "Preference", "Privacy" and "Notification".
- "Save" is off until something changes, and saves the changes of all tabs together. A message says if it worked.
- "Close" drops unsaved changes. The popup shows the saved values when it opens again.
- Each field follows the rules in the docs and shows an error next to the field when it is wrong.
- "Custom" gender shows a text field.
- The date of birth is typed as DD/MM/YYYY. A date that does not exist, or is not in the past, shows an error.
- The user can pick up to 10 interests from the list or type their own. The same interest cannot be added twice. Interests are saved only with "Save".
- After saving, the header, the user's public profile and the app language show the change without a manual reload.
- "Preview my profile" opens the user's own profile page.
- Turning notifications off stops new ones. A test proves it.
- The text comes from `i18n` in both languages.

## Out of scope

- The profile picture: TASK-00038. The "Security and Sign-in" tab: TASK-00039.

## New packages

None

## Notes

- Use the limits and Zod checks from TASK-00015 in the form too.
- Delete `interests-provider.tsx`. Interests now come from the account.
- The list of interests is in `mock-data.ts` (`SUGGESTED_GENRES`). It is real app data, so move it out of there. The names stay the same in both languages, because they are saved as text.
- When the language changes, also set the `language` cookie, so the sign-in pages keep it after signing out.
