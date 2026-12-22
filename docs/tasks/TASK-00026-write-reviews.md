---
id: TASK-00026
status: finished
depends_on: [TASK-00025]
---

# TASK-00026: Write, edit and save reviews as drafts

## Goal

The user can rate and review a song or album in the side panel, save a draft, and publish or edit the review.

## Read first

- `docs/001-business-needs.md`: `song (reviews part)`, `profile/reviews` (write review panel)
- `docs/005-api-routes.md`: `PUT /api/me/drafts`, `GET /api/me/drafts`, `DELETE /api/me/drafts/:id`, `POST /api/reviews`, `PATCH /api/reviews/:id`
- `docs/004-db-schema.md`: `public.review_drafts`

## Requirements

- The three draft endpoints return the shapes and status codes from the docs. Only the writer can see or delete a draft.
- `GET /api/songs/:id` and `GET /api/albums/:id` return the user's draft in `myDraft`.
- Clicking a star under "Your rating" opens the panel with that rating. A signed-out user sees the sign-in popup.
- The panel opens with the user's draft when there is one, else with their published review, else empty.
- The rating changes with the stars and with "-" and "+", in half steps from 1 to 5.
- The text has at most 2000 letters, with a letter count. The user can make the text box bigger and smaller again.
- The user can choose "Public", "My followers" or "Only me". "Public" is the default.
- "Publish" is off until there is a rating and a text. "Save as draft" is off when there is nothing, or nothing new, to save.
- Publishing closes the panel. The review and the new average rating show on the page without a reload.
- Publishing when the user already has a review changes that review. The draft is deleted in both cases.
- Closing the panel with unsaved changes saves them as a draft.
- When saving fails, the user sees an error message and keeps their text.
- The text comes from `i18n` in both languages.

## Out of scope

- The "Reviews" page in the profile: TASK-00027.

## New packages

None

## Notes

- `write-review-drawer-content.tsx` has 158 lines, over our limit of 150. Split it.
- The panel only knows "Public" and "Private" today. Other panels need the three choices too, so keep their names in one place.
- `PATCH /api/reviews/:id` does not touch drafts. After it, delete the draft with `DELETE /api/me/drafts/:id`.
