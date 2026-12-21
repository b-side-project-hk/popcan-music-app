---
id: TASK-00021
status: finished
depends_on: [TASK-00010, TASK-00012, TASK-00019, TASK-00020]
---

# TASK-00021: Like songs and mark them as listened

## Goal

A signed-in user can like songs and albums and mark them as listened, and sees their own marks everywhere.

## Read first

- `docs/001-business-needs.md`: `song`, `album`
- `docs/005-api-routes.md`: `POST /api/me/likes`, `DELETE /api/me/likes`, `POST /api/me/listens`, `DELETE /api/me/listens`
- `docs/004-db-schema.md`: `public.likes`, `public.listens`

## Requirements

- The four endpoints work for songs and albums and return the status codes from the docs. Sending the same request twice gives the same result and no error.
- A request without exactly one of `songId` and `albumId` returns a 400.
- The heart and headphones on the song and album pages show the saved state when the page opens.
- The heart on each album track works.
- A click changes the button right away. When saving fails, the button goes back and the user sees an error message.
- Many fast clicks end in the state the user sees.
- Marking an album as listened does not mark its tracks.
- A signed-out user sees the sign-in popup, and nothing changes.
- `isLiked` and `isListened` are right for the signed-in user in `GET /api/songs`, `GET /api/songs/:id`, `GET /api/albums/:id` and `GET /api/search`.
- The buttons say "like", not "favourite". The text comes from `i18n` in both languages.

## Out of scope

- The "Liked Songs" and "Listened Songs" pages: TASK-00022.
- Likes on reviews: TASK-00024 and TASK-00025.
- Hearts on playlist songs: TASK-00029.

## New packages

None

## Notes

- `burst-toggle-button.tsx` keeps its own state today. Playlists, following and the side panels use it too, so let the parent set the state and handle the click.
- Keep the pop animation. It plays only when the user turns the button on.
