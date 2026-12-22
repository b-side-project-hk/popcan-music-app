---
id: TASK-00028
status: finished
depends_on: [TASK-00024]
---

# TASK-00028: Playlist endpoints

## Goal

The server can create, change, delete, list and save playlists, and only shows a playlist to people who may see it.

## Read first

- `docs/001-business-needs.md`: `playlists`, `playlist`, `profile/playlists`, `add to playlist menu`
- `docs/005-api-routes.md`: all endpoints that start with `/api/playlists`, and `GET /api/me/playlists`
- `docs/004-db-schema.md`: `public.playlists`, `public.playlist_songs`, `public.playlist_saves`

## Requirements

- The eleven endpoints return the shapes and status codes from the docs. A test covers each status code.
- Only people who may see a playlist can open or save it. For others it looks like a missing one (404). Tests cover each visibility choice for the owner, a follower, another user and a signed-out user.
- Only the owner can change or delete a playlist or its songs.
- The name has 1 to 80 letters after removing spaces at both ends. The description has at most 250 letters. Two playlists can have the same name.
- `GET /api/playlists` shows only public playlists of other people, 12 per page. `from=following` shows only those of people the user follows.
- "Popularity" means most saves.
- Adding songs puts them at the end in the order sent, and skips songs that are already there. An unknown song returns a 400.
- A new order must have exactly the songs of the playlist, each once. Else it returns a 400 and nothing changes.
- The order has no gaps after removing songs. Two requests at the same time do not break it.
- Saved playlists that the user may no longer see are left out of `GET /api/me/playlists`.
- `hasSongs` is `true` when the playlist has all songs in `songIds`.

## Out of scope

- Pages and panels: TASK-00029 to TASK-00032.

## New packages

None

## Notes

- Use the "who may see this" rule from TASK-00024.
- Playlists with the same number of saves: newest first, then by ID.
