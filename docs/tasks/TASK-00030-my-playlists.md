---
id: TASK-00030
status: finished
depends_on: [TASK-00029]
---

# TASK-00030: My playlists page

## Goal

The user can see the playlists they created or saved, and create a new one.

## Read first

- `docs/001-business-needs.md`: `profile/playlists`, with "create playlist panel"
- `docs/005-api-routes.md`: `GET /api/me/playlists`, `POST /api/playlists`

## Requirements

- The page has the tabs "Created" and "Saved", with "Created" first, and the card and list views.
- Sorting by "Popularity", "Newest" or "Oldest" works in both tabs.
- The user can unsave a playlist in the "Saved" tab. It then leaves the list.
- Each tab shows its own message from the docs when it is empty.
- "Add" opens the create panel with name, description and who can see it.
- "Create" is off until there is a name. The name has at most 80 letters, and the description at most 250 with a letter count.
- The choices are "Public", "My followers" and "Only me". "Public" is the default. "Unlisted" is gone.
- The new playlist shows in "Created" right after creating it.
- When creating fails, the user sees an error message and keeps what they typed.
- The text comes from `i18n` in both languages.

## Out of scope

- Editing and deleting: TASK-00031.
- The "Add" button on a playlist that adds songs: TASK-00032.

## New packages

None

## Notes

- Use the same names for the three choices as the write review panel.
