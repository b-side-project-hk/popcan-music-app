---
id: TASK-00022
status: finished
depends_on: [TASK-00021]
---

# TASK-00022: "Liked Songs" and "Listened Songs" pages

## Goal

The user can see all songs and albums they liked or marked as listened, and add more from a side panel.

## Read first

- `docs/001-business-needs.md`: `profile/liked-songs`, `profile/listened-songs`
- `docs/005-api-routes.md`: `GET /api/me/likes`, `GET /api/me/listens`, `GET /api/search`, `GET /api/songs`

## Requirements

- `GET /api/me/likes` and `GET /api/me/listens` return the shape and status codes from the docs, 12 items per page, with only the user's own items.
- Both pages show songs and albums together, with the filter "All", "Songs" or "Albums".
- "Newest" and "Oldest" use the date the user liked or marked the item. "Popularity" uses the number of likes and is the default.
- More items load when the user scrolls to the bottom.
- Clicking an item opens its page.
- Each page shows its own message from the docs when it is empty.
- "Add" opens the side panel. The user can search songs and albums, and filter by "New songs" or "Popular songs". With no filter and no search word, both lists show.
- The button on each row adds or removes the item and shows the saved state.
- The page shows the changes after the panel closes.
- The text comes from `i18n` in both languages.

## Out of scope

- The same panel for reviews (TASK-00027) and playlists (TASK-00032).

## New packages

None

## Notes

- Both pages use `media-grid.tsx`, and both panels use `song-picker-drawer-content.tsx`. Keep it that way.
- The panel must search all songs with `GET /api/search`, not only the rows it already has. "New songs" is `GET /api/songs?new=true`, and "Popular songs" is `GET /api/songs?sort=popularity`.
- `picker-list.tsx` filters its rows in the browser. The playlist details panel still needs that, so let the caller choose.
