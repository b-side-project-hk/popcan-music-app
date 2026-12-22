---
id: TASK-00042
status: ready
depends_on: [TASK-00041]
---

# TASK-00042: Remove mock data and write the README

## Goal

Nothing in the app uses mock data any more, and a new developer can start the app by following the README.

## Read first

- `docs/003-project-structure.md`: the whole file
- `docs/006-code-styles.md`: the whole file
- `CONTRIBUTING.md`

## Requirements

- `packages/shared/src/mock-data.ts` and all code that only served it are deleted.
- No unused components, types, exports, text keys or packages are left.
- No text that users see is written inside a component. All of it comes from `i18n`, including `aria-label`, `title`, `placeholder` and error messages.
- No component has more than 150 lines.
- `README.md` explains what PopCan is, what to install, how to start the database, fill it and start the app, how to sign in as a demo member, how to run the tests, and what each key in `.env.example` is for.
- The README steps work from a fresh clone in a temporary folder with an empty database. The report says which steps were tried.
- Every `process.env` key in the code is in `.env.example`, and every key there is used or read by a tool that is named in a comment.

## Out of scope

- Changes in `docs/`. Put differences between the docs and the code in the report.
- Changes in `apps/etl`.
- New features.

## New packages

None

## Notes

- The README is still the one from the shadcn template. Replace it.
- `mock_data` is not in Git. Say in the README that the seed needs this folder, and where the files in it go. Do not add it to Git.
- For the fresh clone, use another Docker Compose project name and port, so the dev database is not touched.
