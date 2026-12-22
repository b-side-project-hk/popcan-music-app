---
id: TASK-00007
status: finished
depends_on: [TASK-00005, TASK-00006]
---

# TASK-00007: Songs page

## Goal

The songs page shows real songs, with a year filter, sorting and "load more". This is the first page on the database, so it also sets the pattern for queries, endpoints and their tests.

## Read first

- `docs/001-business-needs.md`: `songs`
- `docs/005-api-routes.md`: `GET /api/songs`
- `docs/004-db-schema.md`: `curated.songs`, `curated.artists`, `curated.songs_artists_roles`, `public.likes`
- `docs/adr/0001-use-endpoints-after-page-load.md`
- `docs/adr/0002-keep-backend-code-in-shared-package.md`

## Requirements

- `GET /api/songs` returns 12 songs per page in the shape from the docs, and `hasMore` is correct on the last page.
- `year`, `new=true` and `q` filter the songs. `q` matches the title or an artist name, and ignores big and small letters. `%` and `_` in `q` are normal characters.
- `sort` can be `popularity`, `newest` or `oldest`. `popularity` is the default.
- A wrong `year`, `sort` or `page` returns a 400.
- `/songs` shows the first 12 songs in the first HTML. Scrolling down loads 12 more, with the spinning icon, and no song shows twice.
- The year filter has "All Year" and each year from 2022 to this year.
- Changing the filter or the sorting starts again from the first 12 songs. A slow answer to an older choice never replaces the newer one.
- The user sees a message when no song matches, and an error message when loading fails.
- The text on the page comes from `i18n` in both languages.

## Out of scope

- `isLiked` and `isListened` for signed-in users: TASK-00021. Return `false` for now.

## New packages

None

## Notes

- "Popularity" is the number of likes. Songs with the same number go newest first, then highest ID first. Without this fixed order, pages would repeat songs.
- `artist` is the names of the singers, then the featured artists, in `work_group_index` order, joined with `, `.
- Put queries in `packages/shared/src/db`, Zod checks in `packages/shared/src/schemas`, and endpoint tests in `apps/web/__tests__`. The tests call the route's `GET` function with a `Request` and use the test database.
- All our own endpoints return errors as `{ "error": "<short message>" }`.
- Pages must read the database on each request, not during `pnpm build`. Check that the build still passes with the database stopped.
- The old decade filter in `songs-grid.tsx` is replaced by single years. The file is close to 150 lines, so split it if it grows.
