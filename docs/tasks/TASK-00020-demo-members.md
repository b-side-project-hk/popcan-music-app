---
id: TASK-00020
status: finished
depends_on: [TASK-00003, TASK-00014]
---

# TASK-00020: Demo members for trying the app

## Goal

`pnpm db:seed` also adds made-up members with likes, reviews, playlists and follows. The pages for members then have something to show, and the user can sign in as one of them.

## Read first

- `docs/004-db-schema.md`: all `public` tables
- `docs/001-business-needs.md`: `social`, `user`, `profile/reviews`, `profile/playlists`, `notifications`

## Requirements

- There are 30 demo members, `demo1@example.com` to `demo30@example.com`, with made-up names. Some names are Chinese.
- A test proves that a demo member can sign in with the demo password.
- The demo members have:
  - follows in both directions, and at least 2 blocks
  - profiles with all 3 visibility choices, some with a description and interests
  - likes and listens on songs and albums, with different numbers of likes per song, so "Popularity" shows a clear order
  - reviews with all 3 visibility choices and different ratings, and at least 15 public reviews on one song
  - some reviews that are longer than 600 letters, some likes on reviews, and some drafts
  - playlists with all 3 visibility choices, one of them empty and one with 30 songs, and some saved by others
  - read and unread notifications, some older than 5 days
- `demo1` has at least one of each of these, so one account is enough to try every page.
- Running the seed again gives the same rows, and does not change other users.
- The command prints `demo1@example.com` and the demo password at the end.

## Out of scope

- Profile photos. Demo members use the default avatar.

## New packages

None

## Notes

- Demo password: `popcan demo password`.
- Make the password hash with the function from TASK-00014.
- Use fixed IDs for the demo rows, so they can be found and updated again.
- Spread the dates over the last 30 days, counted from the day the seed runs.
- The seed already stops when `DATABASE_URL` is not on `localhost`. Keep it that way, because these accounts have a known password.
