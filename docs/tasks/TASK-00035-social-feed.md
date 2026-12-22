---
id: TASK-00035
status: finished
depends_on: [TASK-00029, TASK-00034]
---

# TASK-00035: Social page

## Goal

The user sees what the people they follow did, newest first.

## Read first

- `docs/001-business-needs.md`: `social`, `settings` (Privacy tab)
- `docs/005-api-routes.md`: `GET /api/me/feed`

## Requirements

- `GET /api/me/feed` returns reviews, likes, listens, follows and new playlists of people the user follows, in the shape and with the status codes from the docs.
- Reviews and playlists follow their own visibility. Likes, listens and follows follow the profile visibility of the person who did them. Tests cover each kind.
- Nothing from or about blocked people shows.
- The newest item is at the top. The page loads 20 more on scroll, and no item is missing or shows twice, also when two items have the same time.
- Review items show stars, the song or album, the text and the like button, which works.
- Names, photos, songs, albums and playlists open their page.
- Each item shows how long ago it was, e.g. 5m, 1h, 2d or 1w.
- The user sees a message when the list is empty.
- A signed-out user sees a short text and a "Sign in" button instead of the list.
- The text comes from `i18n` in both languages.

## Out of scope

- New database tables. The feed is read from the tables that exist.

## New packages

None

## Notes

- Postgres keeps more exact times than JavaScript. Compare times in milliseconds, else items are skipped or repeated between two loads.
- The endpoint only has `before`. When the last item shares its time with others, return all of them in the same answer.
- `docs/005-api-routes.md` shows `followed` and `playlist` only by name. Use `{ id, name, imageUrl }` for `followed` and `{ id, name }` for `playlist`.
- The "5m, 1h" text is used by notifications too.
