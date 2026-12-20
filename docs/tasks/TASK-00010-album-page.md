---
id: TASK-00010
status: finished
depends_on: [TASK-00009]
---

# TASK-00010: Album page

## Goal

The album page shows one album with its tracks, rating and play links.

## Read first

- `docs/001-business-needs.md`: `album`
- `docs/005-api-routes.md`: `GET /api/albums/:id`
- `docs/004-db-schema.md`: `curated.albums`, `curated.albums_songs`, `curated.albums_artists`

## Requirements

- `GET /api/albums/:id` returns the album in the shape from the docs. An unknown ID, or an ID that is not a number, returns a 404.
- The page shows the picture, title, artists, release date, average rating and number of ratings, in the same way as the song page.
- The track list shows the number and title of each track, in the right order. Clicking a track opens the song page.
- "Play" opens the album on Spotify or Apple Music, or that platform's search results when there is no direct link.
- The track buttons show when the mouse is on the track. They always show on a touch screen.
- The text on the page comes from `i18n` in both languages.

## Out of scope

- Like and "listened" buttons, also on tracks: TASK-00021.
- "Add to list": TASK-00032.
- Reviews: TASK-00025.

## New packages

None

## Notes

- my903 has no albums. The seed has 12 demo albums to try this page with.
- The playlist page uses the same `track-actions.tsx`.
