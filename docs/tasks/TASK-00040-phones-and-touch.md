---
id: TASK-00040
status: finished
depends_on: [TASK-00008, TASK-00018, TASK-00023, TASK-00027, TASK-00032, TASK-00038, TASK-00039]
---

# TASK-00040: The app works on phones and tablets

## Goal

Every page and panel can be used on a phone, a tablet and a computer.

## Read first

- `docs/001-business-needs.md`: `all-pages`, `header`, `sidebar`, `album`, `profile/playlists`
- `design-system/components/`: `sidebar`, `sheet`, `top-bar`

## Requirements

- On phones, the menu button in the header opens the sidebar as a slide-out menu. It closes after choosing a page, after a tap outside, and with Escape. Today there is no sidebar on small screens.
- The profile pages use the same slide-out menu with their own links.
- On computers, the menu button still makes the sidebar small or big. The small sidebar shows the name when the mouse is on an icon.
- At 375, 768 and 1280 pixels wide, no page scrolls sideways, no text or button is cut off, and nothing covers something else. This includes the search results, notifications, settings, all side panels and the sign-in pages.
- Everything that shows on mouse-over can also be reached on a touch screen.
- Buttons for touch are at least 40 x 40 pixels.
- The slide-out menu, popups and panels can be used with only the keyboard.

## Out of scope

- A new look for the app. Keep the design as it is.
- Dark mode.

## New packages

None

## Notes

- Check each page with the `playwright-cli` skill at the three widths, signed in as `demo1` and signed out, in English and 繁體中文. List the pages you checked in the report.
