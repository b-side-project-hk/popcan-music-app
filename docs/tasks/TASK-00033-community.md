---
id: TASK-00033
status: finished
depends_on: [TASK-00022]
---

# TASK-00033: Follow and block members

## Goal

The user can find, follow and block other members on the Community page.

## Read first

- `docs/001-business-needs.md`: `profile/community`
- `docs/005-api-routes.md`: `GET /api/users`, `GET /api/me/community`, `POST /api/users/:id/follow`, `DELETE /api/users/:id/follow`, `POST /api/users/:id/block`, `DELETE /api/users/:id/block`
- `docs/004-db-schema.md`: `public.follows`, `public.blocks`

## Requirements

- The six endpoints return the shapes and status codes from the docs. A test covers each status code.
- Blocking removes the follows in both directions. After that, neither can follow the other until the block is removed.
- The page has the tabs "Following", "Followers" and "Blocked", and loads more on scroll.
- The user can unfollow in "Following", block in "Following" and "Followers", and unblock in "Blocked". The lists change right away.
- "Go to Profile" opens the member's profile.
- Each tab shows its own message from the docs when it is empty.
- "Add" opens the "Follow a member" panel with suggested members. Typing a name searches all members instead.
- The user can follow and unfollow in the panel. "No members found." shows when nothing matches.
- The panel never shows the user, or anyone with a block in either direction.
- The text comes from `i18n` in both languages.

## Out of scope

- The follow button on profiles: TASK-00034.
- Notifications for follows: TASK-00036.

## New packages

None

## Notes

- Suggested members: people the user does not follow yet. The score is the number of shared interests plus the number of people the user follows who follow them. Highest score first, then newest member first.
- 20 members per page.
- Return only ID, name and photo. Never return an email.
- A member's name is found even when their profile is private, because the name is always visible.
