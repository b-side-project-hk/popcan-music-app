---
id: TASK-00012
status: finished
depends_on: [TASK-00010, TASK-00011]
---

# TASK-00012: Search in the header

## Goal

The user can search songs, albums, artists and public playlists from every page, and sees results while typing.

## Read first

- `docs/001-business-needs.md`: `search`
- `docs/005-api-routes.md`: `GET /api/search`

## Requirements

- `GET /api/search` returns the four groups in the shape from the docs. `types`, `limit` and `page` work. `limit` is 4 by default and 50 at most.
- An empty `q`, or a wrong `types`, `limit` or `page`, returns a 400.
- Songs and albums match the title or the artist name. Artists and playlists match the name. Big and small letters do not matter, and `%` and `_` are normal characters.
- Playlists that are not "Public" never show. A test proves it.
- The results show while typing. A slow answer to an older word never replaces a newer one.
- The filter "All", "Songs", "Albums", "Artists" or "Playlists" changes the results.
- Each result shows what the docs list for it, and opens the right page. The search box is empty after that.
- "X" clears the search, clicking outside closes the results, and clicking the box again opens them.
- The user sees `No results for "xxx"` when nothing is found.
- The text comes from `i18n` in both languages.

## Out of scope

- "Recently Searched" and the full results page: TASK-00023.
- `isLiked` and `isListened`: TASK-00021.

## New packages

None

## Notes

- Order the results by popularity, the same way as in TASK-00007. Playlists: most saves first. Artists: most songs first.
- `hasMore` is `true` when at least one group has more results.
- Wait about 250 ms after the last key before calling the endpoint.
- About 3,500 songs is small, so a simple `ILIKE` is enough. Do not add a search index or extension.
