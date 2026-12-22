---
id: TASK-00009
status: finished
depends_on: [TASK-00007]
---

# TASK-00009: Song page

## Goal

The song page shows one real song with its picture, artists, rating, credits and play links.

## Read first

- `docs/001-business-needs.md`: `song`
- `docs/005-api-routes.md`: `GET /api/songs/:id`
- `docs/004-db-schema.md`: `curated.songs`, `curated.songs_artists_roles`, `curated.roles`, `public.reviews`

## Requirements

- `GET /api/songs/:id` returns the song in the shape from the docs. An unknown ID, or an ID that is not a number, returns a 404.
- The page shows the picture, title, artists and release date. Each artist name opens that artist's page.
- The release date follows the language, e.g. `12 June 2026` and `2026年6月12日`.
- The page shows the average rating with 1 decimal and the number of ratings. "Only me" reviews do not count. With no ratings, the page says so and does not show `0.0`.
- Clicking the number of ratings jumps to the reviews.
- Credits show one card per person, with the name and all roles. Clicking a card opens that artist's page.
- "Play" opens Spotify or Apple Music in a new tab: the song's own link when there is one, else that platform's search results for the title and artist.
- "Share" copies the page link and shows "URL copied to clipboard" for 2 seconds.
- The text on the page comes from `i18n` in both languages.

## Out of scope

- Like and "listened" buttons: TASK-00021.
- "Add to list": TASK-00032.
- Reviews: TASK-00025. Until then, the reviews part shows the message for no reviews.
- `myReview` and `myDraft`: TASK-00024 and TASK-00026. Return `null` for now.

## New packages

None

## Notes

- Roles in credits are Composer, Arranger, Lyricist and Producer, in that order. The data also has `rap_lyricist`: show it as Lyricist. `singer` and `featuring` are not credits, because those names are already under the title.
- Search links: `https://open.spotify.com/search/<words>` and `https://music.apple.com/hk/search?term=<words>`.
- The album page uses the same `MediaHero` and play button, so keep them shared.
