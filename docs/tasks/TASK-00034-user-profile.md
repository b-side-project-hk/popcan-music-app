---
id: TASK-00034
status: finished
depends_on: [TASK-00025, TASK-00033]
---

# TASK-00034: Public profile page

## Goal

Everyone can open a member's profile and sees only what that member allows.

## Read first

- `docs/001-business-needs.md`: `user`, `settings` (Privacy tab)
- `docs/005-api-routes.md`: `GET /api/users/:id`

## Requirements

- `GET /api/users/:id` returns the shape from the docs, and a 404 for an unknown user.
- The page shows photo, name, description, interests, follower and following numbers, and the rows "Listened", "Liked" and "Reviewed".
- When the visitor may not see the profile, the endpoint and the page have only the name, photo and description. The page says that the profile is private. The private data is not in the HTML either.
- Tests cover "Public", "My followers" and "Only me" for the owner, a follower, another user and a signed-out user.
- "Reviewed" shows only reviews the visitor may see, with stars.
- "Follow" and "Following" work, also on a private profile. The follower number changes right away. A signed-out user sees the sign-in popup.
- The user sees no "Follow" button on their own profile.
- Songs and albums open their page. Each empty row shows "Nothing here yet."
- "Share" copies the profile link.
- The text comes from `i18n` in both languages.

## Out of scope

- Blocking from this page. The docs do not allow it here.
- "Preview my profile" in settings: TASK-00037.

## New packages

None

## Notes

- Each row shows the 20 newest items.
- When one of the two blocked the other, the profile is still visible in the MVP, but following shows an error message.
- Interests come from the database now. `interests-provider.tsx` is still used by the settings popup until TASK-00037.
