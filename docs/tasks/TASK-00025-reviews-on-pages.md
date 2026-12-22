---
id: TASK-00025
status: finished
depends_on: [TASK-00021, TASK-00024]
---

# TASK-00025: Read reviews on the song and album pages

## Goal

The song and album pages show real reviews that users can sort, read in full and like.

## Read first

- `docs/001-business-needs.md`: `song (reviews part)`
- `docs/005-api-routes.md`: `GET /api/reviews`, `POST /api/reviews/:id/like`, `DELETE /api/reviews/:id`
- `design-system/components/`: `song-reviews`, `review-card`, `star-rating`

## Requirements

- Both pages show the reviews the user may see, with photo, name, stars, text and number of likes.
- The user can sort by "Popularity" or "Newest", and load more reviews.
- A long review is cut off, and "more" shows the rest. Short reviews have no "more".
- Liking and unliking changes the number right away. When saving fails, it goes back and the user sees an error message.
- A signed-out user who likes a review sees the sign-in popup.
- Clicking a reviewer opens their profile.
- When the user has a review here, "Your rating" shows their stars, and they can delete the review after confirming. The average rating and number of ratings on the page then change too.
- The user sees a message when there are no reviews.
- The text comes from `i18n` in both languages.

## Out of scope

- Writing, editing and drafts: TASK-00026.

## New packages

None

## Notes

- `reviews.tsx` has 182 lines, over our limit of 150. Split it into smaller files in the same folder. The social page and the song cards use its stars and like button.
- The first reviews come from the server. Sorting and "load more" use the endpoint.
