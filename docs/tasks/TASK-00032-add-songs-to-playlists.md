---
id: TASK-00032
status: finished
depends_on: [TASK-00022, TASK-00031]
---

# TASK-00032: Add songs to playlists

## Goal

The user can add songs to their playlists from a song, an album, a track list, or the playlist itself.

## Read first

- `docs/001-business-needs.md`: `add to playlist menu`, `album`, `profile/playlists` (add songs panel)
- `docs/005-api-routes.md`: `GET /api/me/playlists`, `POST /api/playlists/:id/songs`, `DELETE /api/playlists/:id/songs`, `POST /api/playlists`

## Requirements

- "Add to list" on song and album pages, and the button on each track and playlist song, open the menu.
- The menu shows only the user's own playlists, with a tick on those that already have the song. The user can search them.
- Ticking adds the song, and unticking removes it. On an album page this works for all its tracks.
- "New playlist" opens the create panel. The song or album is added to the new playlist.
- The account icon in the header plays its small animation when a song is added.
- A signed-out user sees the sign-in popup.
- "Add songs" in "View Details" and "Add" on the user's own playlists open the add songs panel. "+" adds a song, and a second click removes it.
- The panel searches all songs, and can filter by "New songs" or "Popular songs". Songs already in the playlist show as added.
- The playlist behind the panel shows the changes without a reload.
- When saving fails, the tick or "+" goes back and the user sees an error message.
- The text comes from `i18n` in both languages.

## Out of scope

- Adding albums in the add songs panel. The docs only list songs there.

## New packages

None

## Notes

- Load the playlists when the menu opens, with `songIds` to get the ticks.
- A playlist that has only some tracks of an album has no tick. Ticking adds the missing ones.
- Use the same search panel as "Liked Songs", but with songs only.
