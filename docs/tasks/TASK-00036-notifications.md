---
id: TASK-00036
status: finished
depends_on: [TASK-00025, TASK-00035]
---

# TASK-00036: Notifications

## Goal

The user gets a notification in the app when someone follows them or likes their review.

## Read first

- `docs/001-business-needs.md`: `notifications`, `settings` (Notification tab)
- `docs/005-api-routes.md`: `GET /api/me/notifications`, `POST /api/me/notifications/read`, `POST /api/users/:id/follow`, `POST /api/reviews/:id/like`
- `docs/004-db-schema.md`: `public.notifications`

## Requirements

- Following someone and liking someone's review make one notification for that person.
- No notification is made when the person turned notifications off, when there is a block in either direction, or when users like their own review.
- Unfollowing or unliking removes the notification, so doing it many times does not fill the list.
- `GET /api/me/notifications` returns all notifications from the last 5 days, and older ones that are not read. Both endpoints return the status codes from the docs.
- `POST /api/me/notifications/read` changes only the user's own notifications. A test proves it.
- The bell has a red dot when there is something new.
- The list shows photo, name, message and time, newest first, with a red dot on new items. It scrolls when it is long.
- Closing the list marks the items that were shown as read, not newer ones.
- A follow item opens that person's profile. A like item opens the user's Reviews page.
- The user sees a message when the list is empty.
- The text comes from `i18n` in both languages.

## Out of scope

- Emails and live updates. New notifications show after a reload.
- The on and off switch: TASK-00037.

## New packages

None

## Notes

- Save the follow or like and its notification in one transaction.
- For a like, the message also names the song or album. The shape in `docs/005-api-routes.md` does not have it, so add `media` as in `GET /api/me/reviews`, and write this in `decisions`.
