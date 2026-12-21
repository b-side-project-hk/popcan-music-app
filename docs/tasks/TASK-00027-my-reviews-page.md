---
id: TASK-00027
status: finished
depends_on: [TASK-00022, TASK-00026]
---

# TASK-00027: My reviews page

## Goal

The user can see the reviews they wrote, the reviews they liked, and their drafts, and can start a new review.

## Read first

- `docs/001-business-needs.md`: `profile/reviews`
- `docs/005-api-routes.md`: `GET /api/me/reviews`, `GET /api/me/drafts`, `DELETE /api/me/drafts/:id`

## Requirements

- The page has the tabs "Written", "Liked" and "Draft", with "Written" first.
- "Written" and "Liked" can be sorted by "Popularity" or "Newest", and load more on scroll. "Draft" shows the newest first.
- Each review shows number, picture, title, artist, text, stars and likes: "No likes yet", "1 like" or "5 likes".
- "Liked" also shows who wrote the review.
- Clicking a review opens the song or album.
- Clicking a draft opens the write review panel with that draft. The user can also delete a draft.
- After publishing or deleting, the tabs show the change without a reload.
- Each tab shows its own message from the docs when it is empty.
- "Add" opens a side panel to search for a song or album. The pencil opens the write review panel for it.
- The text comes from `i18n` in both languages.

## Out of scope

- New endpoints. They exist since TASK-00024 and TASK-00026.

## New packages

None

## Notes

- Use the same search panel as "Liked Songs".
- If the user picks a song they already reviewed, the panel opens with that review.
