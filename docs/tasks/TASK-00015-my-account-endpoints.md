---
id: TASK-00015
status: finished
depends_on: [TASK-00014]
---

# TASK-00015: My account endpoints

## Goal

A signed-in user can read and change their own account data. The sign-in pages and the settings popup use these endpoints.

## Read first

- `docs/005-api-routes.md`: `GET /api/me`, `PATCH /api/me`, `POST /api/me/terms`, `POST /api/me/password`
- `docs/001-business-needs.md`: `sign-in/terms`, `sign-in/name`, `settings`
- `docs/004-db-schema.md`: `public.users`, `public.user_interests`

## Requirements

- All four endpoints return a 401 when nobody is signed in.
- `GET /api/me` returns the shape from the docs, with the right `signInMethods`.
- `PATCH /api/me` changes only the fields that were sent. It returns a 400, and changes nothing, when one field is wrong or unknown:
  - first and last name: 1 to 50 letters after removing spaces at both ends
  - description: at most 250 letters
  - gender, language and visibility: only the values in the docs
  - custom gender: at most 50 letters, and only with the gender `custom`
  - date of birth: a real date in the past
  - interests: at most 10, each 1 to 30 letters, and no two the same when you ignore big and small letters
  - `imageUrl`: only `null` for now
- Changing the first or last name also changes `users.name`.
- A signed-in user sees the app in the language of their account, not of the cookie.
- `POST /api/me/terms` saves the time once. A second call keeps the first time.
- `POST /api/me/password` saves a first password. It returns a 400 when the password is too short, too long or leaked, or when the user already has one.
- Tests cover every status code in the docs.

## Out of scope

- `POST /api/me/picture` and saving a photo link: TASK-00038.
- The settings popup: TASK-00037.

## New packages

None

## Notes

- Use Better Auth's `setPassword` on the server for the first password. The leaked password plugin does not check this call, so call its `isPasswordCompromised` yourself first.
- Keep the letter limits in one place in `packages/shared/src/schemas`, so the forms can use the same numbers.
