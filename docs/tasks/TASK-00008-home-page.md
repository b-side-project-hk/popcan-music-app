---
id: TASK-00008
status: finished
depends_on: [TASK-00007]
---

# TASK-00008: Home page

## Goal

The home page shows new songs, popular artists and popular songs from the database.

## Read first

- `docs/001-business-needs.md`: `home`
- `docs/005-api-routes.md`: `GET /api/artists`, `GET /api/songs`

## Requirements

- "New Hits" shows up to 12 songs released in the last 7 days, newest first.
- "Popular Hits" shows the 12 songs with the most likes.
- "Popular Artists" shows the 12 artists whose songs have the most likes.
- `GET /api/artists` returns the same artists, in the shape from the docs.
- Each row shows "Nothing here yet." when it is empty.
- The arrow buttons show only when there is more to see in that direction.
- Clicking a song or an artist opens its page.
- The text on the page comes from `i18n` in both languages.

## Out of scope

- A home page that follows the user's interests.

## New packages

None

## Notes

- Use the song query from TASK-00007 for both song rows.
- Count likes of songs where the artist is the singer. Writers and producers do not count here.
- Artists with the same number of likes: the one with more songs goes first, then the lowest ID.
- The seed puts 20 songs in the last 7 days. If the row is empty, run `pnpm db:seed` again.
