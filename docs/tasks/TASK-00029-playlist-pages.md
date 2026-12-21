---
id: TASK-00029
status: finished
depends_on: [TASK-00021, TASK-00028]
---

# TASK-00029: Browse and open playlists

## Goal

Everyone can browse public playlists and open one. Signed-in users can save them.

## Read first

- `docs/001-business-needs.md`: `playlists`, `playlist`, `profile/playlists` (view details panel)
- `docs/005-api-routes.md`: `GET /api/playlists`, `GET /api/playlists/:id`, `POST /api/playlists/:id/save`, `DELETE /api/playlists/:id/save`

## Requirements

- `/playlists` shows public playlists of other people in card view or list view. Card view is the default.
- The filter "All members" or "Following" and the sorting work, and more playlists load on scroll.
- A signed-out user who picks "Following" sees the sign-in popup.
- Each card shows 3 songs at a time, and the arrows show more. "View this song" in a song's menu opens the song page.
- The user can save and unsave a playlist on both pages. A signed-out user sees the sign-in popup. The owner sees no "Save" button.
- "View Details" opens the side panel for reading: description, songs, and a search by title or artist.
- `/playlists/<id>` shows the cover, name, description, creator, number of songs and the song list. The creator's name opens their profile.
- Clicking a song opens the song page. The heart on each song works.
- "Play" does nothing when clicked. "Share" copies the link.
- A playlist the user may not see shows the "not found" page.
- `/playlists` shows a message when there are no playlists, and a playlist without songs shows a message too.
- The text comes from `i18n` in both languages.

## Out of scope

- The user's own playlists and editing: TASK-00030 and TASK-00031.
- "Add to playlist" on songs: TASK-00032.

## New packages

None

## Notes

- The cover is the picture of the first song. An empty playlist has the default picture.
- The playlist page uses the same play button as songs today, with a Spotify and Apple Music menu. Here it must have no menu.
- Write "1 song" and "2 songs".
