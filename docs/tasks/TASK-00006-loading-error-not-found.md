---
id: TASK-00006
status: finished
depends_on: [TASK-00004]
---

# TASK-00006: Loading, error and "not found" pages

## Goal

The user always sees what is happening: a loading state, an error message, or a "not found" page.

## Read first

- `docs/001-business-needs.md`: `all-pages`
- `design-system/components/`: `skeleton`

## Requirements

- An unknown link, e.g. `/nothing-here`, shows the "not found" page with the header and a link to home, and returns a 404.
- `/song/<unknown id>`, `/album/<unknown id>`, `/artist/<unknown id>`, `/playlists/<unknown id>` and `/user/<unknown id>` show the same "not found" page.
- When a page fails to load its data, the user sees an error message and a "Try again" button that loads the page again.
- The error page never shows technical details.
- The main pages and the profile pages show grey placeholder shapes while they load.
- The text comes from `i18n` in both languages.

## Out of scope

- Error messages for buttons and saves: TASK-00019.

## New packages

None

## Notes

- Use the Next.js files `loading.tsx`, `error.tsx` and `not-found.tsx`. Read their pages in `apps/web/node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions` first.
- Add a `skeleton` base component to `packages/ui/src/components`.
- When a page has a `loading.tsx`, Next.js may already have sent a 200 before it finds out that the song does not exist. That is fine for the `/song/<unknown id>` kind of link.
