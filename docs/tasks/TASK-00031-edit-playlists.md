---
id: TASK-00031
status: finished
depends_on: [TASK-00030]
---

# TASK-00031: Edit a playlist in "View Details"

## Goal

The owner can change everything about a playlist in the "View Details" panel.

## Read first

- `docs/001-business-needs.md`: `profile/playlists`, with "view details panel"
- `docs/005-api-routes.md`: `PATCH /api/playlists/:id`, `DELETE /api/playlists/:id`, `PUT /api/playlists/:id/songs`, `DELETE /api/playlists/:id/songs`

## Requirements

- The owner can rename the playlist and change who can see it.
- The description saves by itself shortly after the user stops typing. The panel shows that it is saved.
- Closing the panel right after typing does not lose the description.
- "Remove" takes a song out of the playlist.
- The owner can move a song with up and down arrows. The arrows show when the mouse is on a song, and always on a touch screen.
- The owner can also drag a song to a new place with the mouse.
- The new order is still there after a reload.
- The owner can delete the playlist. The app asks "are you sure?" first, and the playlist then leaves the list.
- When saving fails, the panel goes back to the saved state and the user sees an error message.
- Other users see the same panel without any of these controls.
- The page behind the panel shows the changes without a reload.
- The text comes from `i18n` in both languages.

## Out of scope

- "Add songs" in this panel: TASK-00032.

## New packages

None. Use the browser's own drag and drop.

## Notes

- The browser's drag and drop does not work with touch. The arrows cover touch screens.
- The arrows and dragging are off while the user searches in the list, because the list is then not complete.
- `playlist-details-drawer-content.tsx` has 129 lines. Split it before it passes 150.
