---
id: TASK-00004
status: finished
depends_on: [TASK-00001]
---

# TASK-00004: App text in English and 繁體中文

## Goal

The app can show its text in English or 繁體中文. This task builds the way to do it and uses it for the header and both sidebars. Later tasks use it for their own pages.

## Read first

- `docs/001-business-needs.md`: `header`, `sidebar`, `profile (all profile pages)`, `settings` (Preference tab)
- `docs/006-code-styles.md`: `Styling (Tailwind CSS and shadcn)`
- `docs/adr/0002-keep-backend-code-in-shared-package.md`

## Requirements

- `packages/shared/src/i18n` has the same text keys in English and 繁體中文. `pnpm typecheck` fails when a key is missing in one language.
- With the cookie `language=zh-Hant`, the header, the account menu and both sidebars show 繁體中文, and the page has `<html lang="zh-Hant">`.
- With no cookie or an unknown value, they show English and `<html lang="en">`.
- The server sends the right language in the first HTML. The text does not change after the page loads.
- All text in these components comes from `i18n`, including `aria-label` and `title`.
- Tests cover how the language is chosen.

## Out of scope

- Text on the pages: each page's own task.
- Switching the language on the sign-in pages: TASK-00016.
- Saving the language in settings: TASK-00037.

## New packages

None. Do not add an i18n package.

## Notes

- Use plain objects: one file per language, and the type comes from the English one. Text with a number or a name in it can be a small function.
- The root layout reads the cookie and passes the text to client components with one React context. Send only the chosen language to the browser.
- Use written Chinese as used in Hong Kong, not spoken Cantonese. "PopCan", "Spotify" and "Apple Music" stay in English.
