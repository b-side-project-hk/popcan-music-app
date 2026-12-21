---
id: TASK-00038
status: finished
depends_on: [TASK-00037]
---

# TASK-00038: Profile picture

## Goal

The user can upload, crop and remove their profile picture. The browser sends the file straight to Cloudflare R2.

## Read first

- `docs/001-business-needs.md`: `settings` (Profile tab)
- `docs/005-api-routes.md`: `POST /api/me/picture`, `PATCH /api/me`
- `docs/002-tech-stack.md`: `Infra / CI-CD`
- `docs/adr/0006-use-supabase-only-for-postgres.md`

## Requirements

- `POST /api/me/picture` returns an upload link that works for 5 minutes, and the public link of the picture. It returns the status codes from the docs.
- Only JPEG, PNG and WebP up to 5 MB are allowed. The upload link works only for the type and size that were asked for.
- `PATCH /api/me` accepts an `imageUrl` only when it is a link we made for this user. Any other link returns a 400.
- The user can move and zoom the picture in a square before saving, with the mouse and with touch. The popup shows the result.
- The file is uploaded only after the user clicks "Save". The new photo then shows in the header and on the profile.
- "Remove" brings back the default icon after saving.
- The user sees a clear message when the file is not a picture, is too big, or when the upload fails. Their other changes are not lost.
- Without R2 keys, the app works and the upload shows an error message.
- Tests cover the signing with a fixed example, and never call R2.
- The text comes from `i18n` in both languages.

## Out of scope

- Playlist covers. Users cannot upload those in the MVP.
- Creating the R2 bucket.

## New packages

None

## Notes

- There are no R2 keys yet. Write the real code and test it without R2. In `manual_checks`, list the `R2_*` keys, the CORS rule the bucket needs, and the steps to try.
- R2 uses the same signed links as Amazon S3 (Signature Version 4). Make them with `node:crypto`. The AWS documentation has an example with known keys and the expected result, which makes a good test.
- Sign the content type and the content length, so nobody can upload another file with the link.
- Crop with a `canvas` in the browser and upload a 512 x 512 JPEG. Use a new file name for each upload, so browsers do not show the old picture.
