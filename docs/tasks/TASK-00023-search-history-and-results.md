---
id: TASK-00023
status: finished
depends_on: [TASK-00012, TASK-00019]
---

# TASK-00023: Recent searches and the full results page

## Goal

The user sees what they opened before when they click the search box, and can press Enter to see all results.

## Read first

- `docs/001-business-needs.md`: `search`
- `docs/005-api-routes.md`: `GET /api/me/recent-searches`, `POST /api/me/recent-searches`, `GET /api/search`
- `docs/004-db-schema.md`: `public.recent_searches`
- `design-system/components/`: `recently-searched`

## Requirements

- Opening a search result saves it for a signed-in user. Opening the same one again moves it to the top and does not make a second row.
- Clicking the empty search box shows "Recently Searched" with the last 8 items, newest first. Clicking an item opens its page.
- Playlists that the user may no longer see are left out.
- Signed-out users have no recent searches. Nothing shows until they type.
- Both endpoints return the status codes from the docs.
- Pressing Enter opens `/search?q=<words>` with all four groups, and the same filter as in the header.
- The results page shows 12 results per group and can load more.
- The results page works when the user opens its link directly. Without search words it shows a short hint.
- The text comes from `i18n` in both languages.

## Out of scope

- Removing one recent search. The docs do not ask for it.

## New packages

None

## Notes

- Keep the filter in the link too, e.g. `/search?q=sky&type=songs`, so the link can be shared.
- Use the same result rows as the header search.
