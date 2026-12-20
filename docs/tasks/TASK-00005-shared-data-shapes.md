---
id: TASK-00005
status: finished
depends_on: [TASK-00003, TASK-00004]
---

# TASK-00005: Shared components use the API data shapes

## Goal

The shared components take the same data shapes as our endpoints, show real pictures, and link to the right page. Each page can then move from mock data to the database on its own.

## Read first

- `docs/005-api-routes.md`: the "Response structure" of `GET /api/songs`, `GET /api/songs/:id`, `GET /api/albums/:id`, `GET /api/artists/:id`, `GET /api/reviews`, `GET /api/playlists`, `GET /api/users/:id`
- `docs/001-business-needs.md`: `all-pages`, `home`
- `docs/006-code-styles.md`: `TypeScript`, `Styling (Tailwind CSS and shadcn)`
- `design-system/components/`: `song-artwork`, `avatar`

## Requirements

- `packages/shared/src/types.ts` has the shapes from `docs/005-api-routes.md`. `gradient`, `initials` and `plays` are gone from all types.
- `packages/shared/src/mock-data.ts` uses the new shapes, and every page still opens and looks complete.
- Song, album and playlist pictures show `imageUrl` when there is one, and a default picture when it is `null`.
- People and artists show their photo when there is one, and a default avatar when it is `null`.
- Clicking a song card opens `/song/<id>`. Clicking an album card opens `/album/<id>`. Clicking an artist card opens `/artist/<id>`.
- The default picture and avatar use the colours in `globals.css`, with no hex codes.

## Out of scope

- Reading from the database: TASK-00007 and later.
- New buttons or new text on pages.

## New packages

None

## Notes

- The components are mostly `song-card`, `media-artwork`, `media-hero`, `playlist-artwork`, `member-avatar`, `search-results` and `song-picker-drawer-content`, and `artist-row` and `credits` in the page folders. Many of them draw the same `gradient` box by hand. Replace those with one picture component.
- Default avatar: the first letter of the name on one theme colour. The account icon in the header keeps its person icon.
- `rating` can be `null` when a song or album has no ratings yet.
- Use `next/image`. Pictures are local files in development. In production they come from the host in `R2_PUBLIC_URL`, so allow that host in `next.config.ts` when the value is set.
- Keep the mock data small. It is deleted in TASK-00042, so remove what no page uses.
