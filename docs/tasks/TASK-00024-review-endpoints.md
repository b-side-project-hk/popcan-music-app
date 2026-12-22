---
id: TASK-00024
status: finished
depends_on: [TASK-00019, TASK-00020]
---

# TASK-00024: Review endpoints

## Goal

The server can save, change, delete, list and like reviews, and only shows a review to people who may see it.

## Read first

- `docs/001-business-needs.md`: `song (reviews part)`, `profile/reviews`, `settings` (Privacy tab)
- `docs/005-api-routes.md`: `GET /api/reviews`, `POST /api/reviews`, `PATCH /api/reviews/:id`, `DELETE /api/reviews/:id`, `POST /api/reviews/:id/like`, `DELETE /api/reviews/:id/like`, `GET /api/me/reviews`
- `docs/004-db-schema.md`: `public.reviews`, `public.review_drafts`, `public.review_likes`, `public.follows`

## Requirements

- The seven endpoints return the shapes and status codes from the docs. A test covers each status code.
- "Public" reviews are visible to everyone, "My followers" to the writer's followers, and "Only me" to the writer. Tests cover each choice for the writer, a follower, another user and a signed-out user.
- A private review looks the same as a missing one: liking it returns a 404.
- A rating is 1 to 5 in half steps. The text has 1 to 2000 letters after removing spaces at both ends.
- A second review of the same song or album returns a 409.
- Publishing deletes the user's draft for that song or album.
- Reviews can be sorted by `popularity` (most likes first) and `newest`, with 12 per page.
- `GET /api/me/reviews` returns reviews the user wrote, or reviews they liked. A liked review they may no longer see is left out.
- `GET /api/songs/:id` and `GET /api/albums/:id` return the user's own review in `myReview`.

## Out of scope

- Pages: TASK-00025 to TASK-00027.
- Drafts: TASK-00026.
- Notifications for likes: TASK-00036.

## New packages

None

## Notes

- Playlists, profiles and the social page use the same three choices. Write the rule "who may see this" once in `packages/shared`.
- Users may like their own review. The docs do not forbid it.
- Reviews with the same number of likes: newest first, then by ID, so pages never repeat a review.
