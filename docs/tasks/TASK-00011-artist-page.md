---
id: TASK-00011
status: finished
depends_on: [TASK-00009]
---

# TASK-00011: Artist page

## Goal

The artist page shows one artist with their songs in each role, and the artists they work with.

## Read first

- `docs/001-business-needs.md`: `artist`
- `docs/005-api-routes.md`: `GET /api/artists/:id`
- `docs/004-db-schema.md`: `curated.artists`, `curated.roles`, `curated.songs_artists_roles`

## Requirements

- `GET /api/artists/:id` returns the artist in the shape from the docs. An unknown ID, or an ID that is not a number, returns a 404.
- The page shows the photo or default avatar, the name, and the description when there is one.
- The role buttons show only the roles this artist has, each with its number of songs.
- The first 3 roles are on when the page opens. The user can turn each one on or off.
- Each role that is on shows a row with all its songs, newest first.
- When all roles are off, a message asks the user to pick a role.
- "Crossover with" shows up to 12 other artists who are on the same songs, with the most shared songs first. The row is hidden when there are none.
- "Play" opens the artist on Spotify or Apple Music, or that platform's search results for the name.
- "Share" copies the page link.
- The text on the page, including role names, comes from `i18n` in both languages.

## Out of scope

- Following an artist. The app does not have this.

## New packages

None

## Notes

- Role order: Vocal, Composer, Lyricist, Producer, Arranger, Featuring.
- In the database, Vocal is `singer`. `rap_lyricist` counts as Lyricist. Count a song once when the artist has both `lyricist` and `rap_lyricist` on it.
- Some artists have more than 100 songs in a role. Load pictures only when they come into view.
