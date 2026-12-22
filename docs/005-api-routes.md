# Overview

| Module | Method | Endpoint | Purpose |
| --- | --- | --- | --- |
| Authentication | POST | [/api/auth/check-email](#post-apiauthcheck-email) | Check how an email signs in |
| Authentication | POST | [/api/auth/email-otp/send-verification-otp](#post-apiauthemail-otpsend-verification-otp) | Email a 6-digit code to a new user |
| Authentication | POST | [/api/auth/sign-in/email-otp](#post-apiauthsign-inemail-otp) | Check the code, create the account and sign in |
| Authentication | POST | [/api/auth/sign-in/email](#post-apiauthsign-inemail) | Sign in with a password |
| Authentication | POST | [/api/auth/sign-in/social](#post-apiauthsign-insocial) | Start Google sign-in |
| Authentication | GET | [/api/auth/callback/google](#get-apiauthcallbackgoogle) | Finish Google sign-in |
| Authentication | POST | [/api/auth/sign-out](#post-apiauthsign-out) | Sign out |
| Authentication | POST | [/api/auth/email-otp/request-password-reset](#post-apiauthemail-otprequest-password-reset) | Email a code to reset a password |
| Authentication | POST | [/api/auth/email-otp/reset-password](#post-apiauthemail-otpreset-password) | Set a new password with the code |
| Authentication | POST | [/api/auth/change-password](#post-apiauthchange-password) | Change the password |
| Authentication | POST | [/api/auth/link-social](#post-apiauthlink-social) | Turn on Google sign-in |
| Authentication | POST | [/api/auth/delete-user](#post-apiauthdelete-user) | Delete the account and all its data |
| My account | GET | [/api/me](#get-apime) | Get my account and settings |
| My account | PATCH | [/api/me](#patch-apime) | Change my name, profile or settings |
| My account | POST | [/api/me/terms](#post-apimeterms) | Save that I agreed to the terms |
| My account | POST | [/api/me/password](#post-apimepassword) | Create my first password |
| My account | POST | [/api/me/picture](#post-apimepicture) | Get a link to upload my photo to R2 |
| Songs | GET | [/api/songs](#get-apisongs) | Get songs |
| Songs | GET | [/api/songs/:id](#get-apisongsid) | Get one song with its credits |
| Albums | GET | [/api/albums/:id](#get-apialbumsid) | Get one album with its tracks |
| Artists | GET | [/api/artists](#get-apiartists) | Get popular artists, most liked first |
| Artists | GET | [/api/artists/:id](#get-apiartistsid) | Get one artist with songs by role |
| Search | GET | [/api/search](#get-apisearch) | Search songs, albums, artists and public playlists |
| Search | GET | [/api/me/recent-searches](#get-apimerecent-searches) | Get results I opened before |
| Search | POST | [/api/me/recent-searches](#post-apimerecent-searches) | Save a result I opened |
| Reviews | GET | [/api/reviews](#get-apireviews) | Get reviews of a song or album |
| Reviews | POST | [/api/reviews](#post-apireviews) | Publish a review and delete its draft |
| Reviews | PATCH | [/api/reviews/:id](#patch-apireviewsid) | Edit a review |
| Reviews | DELETE | [/api/reviews/:id](#delete-apireviewsid) | Delete a review |
| Reviews | POST | [/api/reviews/:id/like](#post-apireviewsidlike) | Like a review and notify the writer |
| Reviews | DELETE | [/api/reviews/:id/like](#delete-apireviewsidlike) | Unlike a review |
| Reviews | GET | [/api/me/reviews](#get-apimereviews) | Get reviews I wrote or liked |
| Reviews | GET | [/api/me/drafts](#get-apimedrafts) | Get my draft reviews, newest first |
| Reviews | PUT | [/api/me/drafts](#put-apimedrafts) | Save a draft, one per song or album |
| Reviews | DELETE | [/api/me/drafts/:id](#delete-apimedraftsid) | Delete a draft |
| Likes | GET | [/api/me/likes](#get-apimelikes) | Get songs and albums I liked |
| Likes | POST | [/api/me/likes](#post-apimelikes) | Like a song or album |
| Likes | DELETE | [/api/me/likes](#delete-apimelikes) | Unlike a song or album |
| Listens | GET | [/api/me/listens](#get-apimelistens) | Get songs and albums I listened to |
| Listens | POST | [/api/me/listens](#post-apimelistens) | Mark a song or album as listened |
| Listens | DELETE | [/api/me/listens](#delete-apimelistens) | Unmark a song or album as listened |
| Playlists | GET | [/api/playlists](#get-apiplaylists) | Get other people's public playlists |
| Playlists | GET | [/api/me/playlists](#get-apimeplaylists) | Get playlists I created or saved |
| Playlists | POST | [/api/playlists](#post-apiplaylists) | Create a playlist |
| Playlists | GET | [/api/playlists/:id](#get-apiplaylistsid) | Get one playlist with its songs |
| Playlists | PATCH | [/api/playlists/:id](#patch-apiplaylistsid) | Change name, description or who can see it |
| Playlists | DELETE | [/api/playlists/:id](#delete-apiplaylistsid) | Delete a playlist |
| Playlists | POST | [/api/playlists/:id/songs](#post-apiplaylistsidsongs) | Add songs, skip ones already in it |
| Playlists | PUT | [/api/playlists/:id/songs](#put-apiplaylistsidsongs) | Change the song order |
| Playlists | DELETE | [/api/playlists/:id/songs](#delete-apiplaylistsidsongs) | Remove songs |
| Playlists | POST | [/api/playlists/:id/save](#post-apiplaylistsidsave) | Save a playlist |
| Playlists | DELETE | [/api/playlists/:id/save](#delete-apiplaylistsidsave) | Unsave a playlist |
| Users | GET | [/api/users](#get-apiusers) | Search members, or get suggested ones |
| Users | GET | [/api/users/:id](#get-apiusersid) | Get a user's public profile |
| Users | POST | [/api/users/:id/follow](#post-apiusersidfollow) | Follow a user and notify them |
| Users | DELETE | [/api/users/:id/follow](#delete-apiusersidfollow) | Unfollow a user |
| Users | POST | [/api/users/:id/block](#post-apiusersidblock) | Block a user and remove both follows |
| Users | DELETE | [/api/users/:id/block](#delete-apiusersidblock) | Unblock a user |
| Users | GET | [/api/me/community](#get-apimecommunity) | Get people I follow, my followers or people I blocked |
| Social | GET | [/api/me/feed](#get-apimefeed) | Get what people I follow did, newest first |
| Notifications | GET | [/api/me/notifications](#get-apimenotifications) | Get the last 5 days, and older unread ones |
| Notifications | POST | [/api/me/notifications/read](#post-apimenotificationsread) | Mark notifications as read |

## Remarks

- The browser sends the session cookie in the request headers. Endpoints marked "Authentication: Required" work only when this cookie is valid. If it is missing or expired, they return 401.

# API Endpoints

## POST /api/auth/check-email

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | sign-in |
| Authentication | Not required |
| Permissions | None |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK, 400 invalid email, 429 too many tries |

**Request body**

```json
{ "email": "amy@mail.com" }
```

**Response structure**

```jsonc
{ "method": "password" } // password, google or new
```

[Back to Overview](#overview)

## POST /api/auth/email-otp/send-verification-otp

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | sign-in, sign-in/verify |
| Authentication | Not required |
| Permissions | None |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK, 400 invalid email, 429 too many tries |

**Request body**

```json
{ "email": "amy@mail.com", "type": "sign-in" }
```

**Response structure**

```json
{ "success": true }
```

[Back to Overview](#overview)

## POST /api/auth/sign-in/email-otp

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | sign-in/verify |
| Authentication | Not required |
| Permissions | None |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK, 400 wrong or old code, 403 code tried 5 times, 429 too many tries |

**Request body**

```json
{ "email": "amy@mail.com", "otp": "123456" }
```

**Response structure**

```json
{ "token": "abc", "user": { "id": "u1", "email": "amy@mail.com" } }
```

[Back to Overview](#overview)

## POST /api/auth/sign-in/email

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | sign-in |
| Authentication | Not required |
| Permissions | None |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK, 400 invalid email, 401 wrong email or password, 429 too many tries |

**Request body**

```json
{ "email": "amy@mail.com", "password": "my long password" }
```

**Response structure**

```json
{ "redirect": false, "token": "abc", "user": { "id": "u1", "email": "amy@mail.com" } }
```

[Back to Overview](#overview)

## POST /api/auth/sign-in/social

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | sign-in |
| Authentication | Not required |
| Permissions | None |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK, 429 too many tries |

**Request body**

```json
{
  "provider": "google",
  "callbackURL": "/",
  "newUserCallbackURL": "/sign-in/terms",
  "errorCallbackURL": "/sign-in"
}
```

**Response structure**

```json
{ "url": "https://accounts.google.com/...", "redirect": true }
```

[Back to Overview](#overview)

## GET /api/auth/callback/google

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | sign-in, settings (called by Google) |
| Authentication | Not required |
| Permissions | None |
| Path parameters | None |
| Query parameters | `code`, `state` (both from Google) |
| Possible status codes | 302 go to the next page, or back with an error |

**Request body**

```text
None
```

**Response structure**

```text
Redirect to /, /sign-in/terms or /sign-in?error=...
```

[Back to Overview](#overview)

## POST /api/auth/sign-out

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | header |
| Authentication | Not required. Does nothing when signed out |
| Permissions | None |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK |

**Request body**

```text
None
```

**Response structure**

```json
{ "success": true }
```

[Back to Overview](#overview)

## POST /api/auth/email-otp/request-password-reset

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | sign-in |
| Authentication | Not required |
| Permissions | None |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK (also when the email is unknown), 400 invalid email, 429 too many tries |

**Request body**

```json
{ "email": "amy@mail.com" }
```

**Response structure**

```json
{ "success": true }
```

[Back to Overview](#overview)

## POST /api/auth/email-otp/reset-password

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | sign-in |
| Authentication | Not required |
| Permissions | None |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK, 400 wrong or old code, or weak password, 403 code tried 5 times, 429 too many tries |

**Request body**

```json
{ "email": "amy@mail.com", "otp": "123456", "password": "my new long password" }
```

**Response structure**

```json
{ "success": true }
```

[Back to Overview](#overview)

## POST /api/auth/change-password

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | settings |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK, 400 wrong current password or weak new one, 401 not signed in, 429 too many tries |

**Request body**

```json
{ "currentPassword": "my long password", "newPassword": "my new long password" }
```

**Response structure**

```json
{ "token": null, "user": { "id": "u1", "email": "amy@mail.com" } }
```

[Back to Overview](#overview)

## POST /api/auth/link-social

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | settings |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK, 401 not signed in |

**Request body**

```json
{ "provider": "google", "callbackURL": "/" }
```

**Response structure**

```json
{ "url": "https://accounts.google.com/...", "redirect": true }
```

[Back to Overview](#overview)

## POST /api/auth/delete-user

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | settings |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK, 400 wrong password or must sign in again, 401 not signed in |

**Request body**

```jsonc
{ "password": "my long password" } // leave out for Google-only users
```

**Response structure**

```json
{ "success": true, "message": "User deleted" }
```

[Back to Overview](#overview)

## GET /api/me

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | header, sign-in, settings |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```jsonc
{
  "id": "u1",
  "email": "amy@mail.com",
  "firstName": "Amy",
  "lastName": "Chan",
  "imageUrl": null,
  "description": "I love jazz",
  "gender": "custom", // female, male, custom or prefer_not_to_say
  "customGender": "My text",
  "dateOfBirth": "2000-01-31",
  "language": "en", // en or zh-Hant
  "visibility": "public", // public, followers or only_me
  "notificationsEnabled": true,
  "interests": ["Jazz"],
  "termsAccepted": true,
  "signInMethods": ["password"] // password, google
}
```

[Back to Overview](#overview)

## PATCH /api/me

| Key | Value |
| --- | --- |
| Method | PATCH |
| Usage in page(s) | sign-in/name, settings |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK, 400 invalid input, 401 not signed in |

**Request body**

```jsonc
// Send only what changed
{
  "firstName": "Amy",
  "imageUrl": null, // null removes the photo
  "interests": ["Jazz", "Rock"] // max 10
}
```

**Response structure**

```jsonc
// Same shape as GET /api/me
{ "id": "u1", "firstName": "Amy", "interests": ["Jazz", "Rock"] }
```

[Back to Overview](#overview)

## POST /api/me/terms

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | sign-in/terms |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 204 saved, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## POST /api/me/password

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | sign-in/verify, settings |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 204 saved, 400 weak password or already has one, 401 not signed in |

**Request body**

```json
{ "newPassword": "my long password" }
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## POST /api/me/picture

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | settings |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK, 400 not an image or over 5MB, 401 not signed in |

**Request body**

```json
{ "type": "image/jpeg", "size": 204800 }
```

**Response structure**

```jsonc
{
  "uploadUrl": "https://r2.example/upload/u1.jpg",
  "imageUrl": "https://r2.example/u1.jpg" // save it with PATCH /api/me
}
```

[Back to Overview](#overview)

## GET /api/songs

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | home, songs, profile/playlists, profile/listened-songs, profile/liked-songs, profile/reviews |
| Authentication | Not required. Signed-in users also see their own marks, e.g. `isLiked` |
| Permissions | None |
| Path parameters | None |
| Query parameters | `q` (title or artist), `new` (true = last 7 days), `year` (e.g. 2026, empty = all years), `sort` (popularity, newest, oldest), `page` (12 per page) |
| Possible status codes | 200 OK, 400 invalid filter |

**Request body**

```text
None
```

**Response structure**

```json
{
  "songs": [
    {
      "id": 101,
      "title": "Sky",
      "artist": "Amy",
      "imageUrl": null,
      "releaseDate": "2026-12-01",
      "isLiked": true,
      "isListened": false
    }
  ],
  "hasMore": true
}
```

[Back to Overview](#overview)

## GET /api/songs/:id

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | song, profile/reviews |
| Authentication | Not required. Signed-in users also see their own marks, e.g. `isLiked` |
| Permissions | None |
| Path parameters | `id` (song ID) |
| Query parameters | None |
| Possible status codes | 200 OK, 404 not found |

**Request body**

```text
None
```

**Response structure**

```jsonc
{
  "id": 101,
  "title": "Sky",
  "artists": [{ "id": 7, "name": "Amy" }],
  "imageUrl": null,
  "releaseDate": "2026-12-01",
  "spotifyUrl": null, // null = open search results
  "appleMusicUrl": null,
  "rating": 3.2,
  "ratingCount": 10,
  "isLiked": true,
  "isListened": false,
  "credits": [{ "artistId": 7, "name": "Amy", "imageUrl": null, "roles": ["Composer"] }],
  "myReview": null,
  "myDraft": { "id": "d1", "rating": 4.5, "text": "Nice", "visibility": "public" }
}
```

[Back to Overview](#overview)

## GET /api/albums/:id

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | album, profile/reviews |
| Authentication | Not required. Signed-in users also see their own marks, e.g. `isLiked` |
| Permissions | None |
| Path parameters | `id` (album ID) |
| Query parameters | None |
| Possible status codes | 200 OK, 404 not found |

**Request body**

```text
None
```

**Response structure**

```json
{
  "id": 20,
  "title": "Blue",
  "artists": [{ "id": 7, "name": "Amy" }],
  "imageUrl": null,
  "releaseDate": "2026-12-01",
  "spotifyUrl": null,
  "appleMusicUrl": null,
  "rating": 4.1,
  "ratingCount": 8,
  "isLiked": false,
  "isListened": true,
  "tracks": [{ "id": 101, "number": 1, "title": "Sky", "isLiked": true }],
  "myReview": null,
  "myDraft": null
}
```

[Back to Overview](#overview)

## GET /api/artists

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | home |
| Authentication | Not required |
| Permissions | None |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK |

**Request body**

```text
None
```

**Response structure**

```json
{ "artists": [{ "id": 7, "name": "Amy", "imageUrl": null }] }
```

[Back to Overview](#overview)

## GET /api/artists/:id

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | artist |
| Authentication | Not required |
| Permissions | None |
| Path parameters | `id` (artist ID) |
| Query parameters | None |
| Possible status codes | 200 OK, 404 not found |

**Request body**

```text
None
```

**Response structure**

```json
{
  "id": 7,
  "name": "Amy",
  "imageUrl": null,
  "description": "Singer from Hong Kong",
  "spotifyUrl": null,
  "appleMusicUrl": null,
  "roles": [
    {
      "role": "Vocal",
      "count": 24,
      "songs": [{ "id": 101, "title": "Sky", "artist": "Amy", "imageUrl": null }]
    }
  ],
  "crossoverArtists": [{ "id": 8, "name": "Ben", "imageUrl": null }]
}
```

[Back to Overview](#overview)

## GET /api/search

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | search, profile/listened-songs, profile/liked-songs, profile/reviews |
| Authentication | Not required. Signed-in users also see their own marks, e.g. `isLiked` |
| Permissions | None |
| Path parameters | None |
| Query parameters | `q` (required), `types` (songs, albums, artists, playlists, default all), `limit` (per group, default 4), `page` |
| Possible status codes | 200 OK, 400 no search word |

**Request body**

```text
None
```

**Response structure**

```jsonc
{
  "songs": [
    {
      "id": 101,
      "title": "Sky",
      "artist": "Amy",
      "imageUrl": null,
      "releaseDate": "2026-12-01",
      "isLiked": true,
      "isListened": false
    }
  ],
  "albums": [], // same shape as songs
  "artists": [{ "id": 7, "name": "Amy", "imageUrl": null, "roles": ["Vocal"] }],
  "playlists": [{ "id": "p1", "name": "Sky mix" }],
  "hasMore": false
}
```

[Back to Overview](#overview)

## GET /api/me/recent-searches

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | search |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```jsonc
{
  "items": [
    { "type": "song", "id": 101, "title": "Sky", "imageUrl": null } // song, album, artist or playlist
  ]
}
```

[Back to Overview](#overview)

## POST /api/me/recent-searches

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | search |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 204 saved, 400 invalid input, 401 not signed in, 404 not found |

**Request body**

```jsonc
{ "songId": 101 } // or albumId, artistId, playlistId
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## GET /api/reviews

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | song, album |
| Authentication | Not required. Signed-in users also see their own marks, e.g. `isLiked` |
| Permissions | Only reviews the user is allowed to see |
| Path parameters | None |
| Query parameters | `songId` or `albumId` (one is required), `sort` (popularity, newest), `page` |
| Possible status codes | 200 OK, 400 no song or album ID |

**Request body**

```text
None
```

**Response structure**

```json
{
  "reviews": [
    {
      "id": "r1",
      "user": { "id": "u2", "name": "Ben Lee", "imageUrl": null },
      "rating": 4.5,
      "text": "Nice",
      "likeCount": 5,
      "isLiked": false,
      "createdAt": "2026-12-19T08:00:00Z"
    }
  ],
  "hasMore": false
}
```

[Back to Overview](#overview)

## POST /api/reviews

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | song, album, profile/reviews |
| Authentication | Required |
| Permissions | Any user |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 201 created, 400 no rating or text, 401 not signed in, 404 song or album not found, 409 already reviewed |

**Request body**

```jsonc
{ "songId": 101, "rating": 4.5, "text": "Nice", "visibility": "public" } // or albumId
```

**Response structure**

```json
{ "id": "r1" }
```

[Back to Overview](#overview)

## PATCH /api/reviews/:id

| Key | Value |
| --- | --- |
| Method | PATCH |
| Usage in page(s) | song, album, profile/reviews |
| Authentication | Required |
| Permissions | Owner only |
| Path parameters | `id` (review ID) |
| Query parameters | None |
| Possible status codes | 200 OK, 400 invalid input, 401 not signed in, 403 not the owner, 404 not found |

**Request body**

```json
{ "rating": 5, "text": "Very nice" }
```

**Response structure**

```json
{ "id": "r1", "rating": 5, "text": "Very nice", "visibility": "public" }
```

[Back to Overview](#overview)

## DELETE /api/reviews/:id

| Key | Value |
| --- | --- |
| Method | DELETE |
| Usage in page(s) | song, album, profile/reviews |
| Authentication | Required |
| Permissions | Owner only |
| Path parameters | `id` (review ID) |
| Query parameters | None |
| Possible status codes | 204 deleted, 401 not signed in, 403 not the owner, 404 not found |

**Request body**

```text
None
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## POST /api/reviews/:id/like

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | song, album, social, profile/reviews |
| Authentication | Required |
| Permissions | People allowed to see it |
| Path parameters | `id` (review ID) |
| Query parameters | None |
| Possible status codes | 204 liked, 401 not signed in, 404 not found or private |

**Request body**

```text
None
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## DELETE /api/reviews/:id/like

| Key | Value |
| --- | --- |
| Method | DELETE |
| Usage in page(s) | song, album, social, profile/reviews |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | `id` (review ID) |
| Query parameters | None |
| Possible status codes | 204 unliked, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## GET /api/me/reviews

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | profile/reviews |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | `type` (written, liked), `sort` (popularity, newest), `page` |
| Possible status codes | 200 OK, 400 invalid filter, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```json
{
  "reviews": [
    {
      "id": "r1",
      "media": { "type": "song", "id": 101, "title": "Sky", "artist": "Amy", "imageUrl": null },
      "user": { "id": "u1", "name": "Amy Chan" },
      "rating": 4.5,
      "text": "Nice",
      "visibility": "public",
      "likeCount": 5
    }
  ],
  "hasMore": false
}
```

[Back to Overview](#overview)

## GET /api/me/drafts

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | profile/reviews |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```json
{
  "drafts": [
    {
      "id": "d1",
      "media": { "type": "song", "id": 101, "title": "Sky", "artist": "Amy", "imageUrl": null },
      "rating": null,
      "text": "Nice",
      "visibility": "public",
      "updatedAt": "2026-12-19T08:00:00Z"
    }
  ]
}
```

[Back to Overview](#overview)

## PUT /api/me/drafts

| Key | Value |
| --- | --- |
| Method | PUT |
| Usage in page(s) | song, album, profile/reviews |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK, 400 no rating and no text, 401 not signed in, 404 song or album not found |

**Request body**

```jsonc
{ "songId": 101, "rating": null, "text": "Nice", "visibility": "public" } // or albumId
```

**Response structure**

```json
{ "id": "d1", "updatedAt": "2026-12-19T08:00:00Z" }
```

[Back to Overview](#overview)

## DELETE /api/me/drafts/:id

| Key | Value |
| --- | --- |
| Method | DELETE |
| Usage in page(s) | profile/reviews |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | `id` (draft ID) |
| Query parameters | None |
| Possible status codes | 204 deleted, 401 not signed in, 404 not found |

**Request body**

```text
None
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## GET /api/me/likes

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | profile/liked-songs |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | `type` (all, songs, albums), `sort` (popularity, newest, oldest), `page` |
| Possible status codes | 200 OK, 400 invalid filter, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```jsonc
{
  "items": [
    { "type": "song", "id": 101, "title": "Sky", "artist": "Amy", "imageUrl": null } // song or album
  ],
  "hasMore": false
}
```

[Back to Overview](#overview)

## POST /api/me/likes

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | song, album, playlist, profile/liked-songs |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 204 saved, 400 no song or album ID, 401 not signed in, 404 song or album not found |

**Request body**

```jsonc
{ "songId": 101 } // or albumId
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## DELETE /api/me/likes

| Key | Value |
| --- | --- |
| Method | DELETE |
| Usage in page(s) | song, album, playlist, profile/liked-songs |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | `songId` or `albumId` (one is required) |
| Possible status codes | 204 removed, 400 no song or album ID, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## GET /api/me/listens

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | profile/listened-songs |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | `type` (all, songs, albums), `sort` (popularity, newest, oldest), `page` |
| Possible status codes | 200 OK, 400 invalid filter, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```jsonc
{
  "items": [
    { "type": "song", "id": 101, "title": "Sky", "artist": "Amy", "imageUrl": null } // song or album
  ],
  "hasMore": false
}
```

[Back to Overview](#overview)

## POST /api/me/listens

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | song, album, profile/listened-songs |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 204 saved, 400 no song or album ID, 401 not signed in, 404 song or album not found |

**Request body**

```jsonc
{ "songId": 101 } // or albumId
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## DELETE /api/me/listens

| Key | Value |
| --- | --- |
| Method | DELETE |
| Usage in page(s) | song, album, profile/listened-songs |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | `songId` or `albumId` (one is required) |
| Possible status codes | 204 removed, 400 no song or album ID, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## GET /api/playlists

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | playlists |
| Authentication | Not required, but required for `from=following` |
| Permissions | None |
| Path parameters | None |
| Query parameters | `from` (all, following), `sort` (popularity, newest, oldest), `page` |
| Possible status codes | 200 OK, 400 invalid filter, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```json
{
  "playlists": [
    {
      "id": "p1",
      "name": "Sky mix",
      "user": { "id": "u2", "name": "Ben Lee" },
      "songCount": 1,
      "isSaved": false,
      "songs": [{ "id": 101, "title": "Sky", "artist": "Amy", "imageUrl": null }]
    }
  ],
  "hasMore": false
}
```

[Back to Overview](#overview)

## GET /api/me/playlists

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | profile/playlists, add to playlist menu |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | `type` (created, saved), `sort` (popularity, newest, oldest), `songIds` (e.g. 101,102, fills `hasSongs`) |
| Possible status codes | 200 OK, 400 invalid filter, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```json
{
  "playlists": [
    {
      "id": "p1",
      "name": "Sky mix",
      "user": { "id": "u2", "name": "Ben Lee" },
      "songCount": 1,
      "hasSongs": false,
      "songs": [{ "id": 101, "title": "Sky", "artist": "Amy", "imageUrl": null }]
    }
  ]
}
```

[Back to Overview](#overview)

## POST /api/playlists

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | profile/playlists, add to playlist menu |
| Authentication | Required |
| Permissions | Any user |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 201 created, 400 invalid input, 401 not signed in |

**Request body**

```json
{ "name": "Sky mix", "description": "For rainy days", "visibility": "public" }
```

**Response structure**

```json
{ "id": "p1" }
```

[Back to Overview](#overview)

## GET /api/playlists/:id

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | playlist, playlists, profile/playlists |
| Authentication | Not required. Signed-in users also see their own marks, e.g. `isLiked` |
| Permissions | People allowed to see it |
| Path parameters | `id` (playlist ID) |
| Query parameters | None |
| Possible status codes | 200 OK, 404 not found or private |

**Request body**

```text
None
```

**Response structure**

```json
{
  "id": "p1",
  "name": "Sky mix",
  "description": "For rainy days",
  "visibility": "public",
  "user": { "id": "u2", "name": "Ben Lee" },
  "songCount": 1,
  "isSaved": false,
  "songs": [{ "id": 101, "title": "Sky", "artist": "Amy", "imageUrl": null, "isLiked": true }]
}
```

[Back to Overview](#overview)

## PATCH /api/playlists/:id

| Key | Value |
| --- | --- |
| Method | PATCH |
| Usage in page(s) | profile/playlists |
| Authentication | Required |
| Permissions | Owner only |
| Path parameters | `id` (playlist ID) |
| Query parameters | None |
| Possible status codes | 200 OK, 400 invalid input, 401 not signed in, 403 not the owner, 404 not found |

**Request body**

```json
{ "name": "Rain mix" }
```

**Response structure**

```json
{ "id": "p1", "name": "Rain mix", "description": "For rainy days", "visibility": "public" }
```

[Back to Overview](#overview)

## DELETE /api/playlists/:id

| Key | Value |
| --- | --- |
| Method | DELETE |
| Usage in page(s) | profile/playlists |
| Authentication | Required |
| Permissions | Owner only |
| Path parameters | `id` (playlist ID) |
| Query parameters | None |
| Possible status codes | 204 deleted, 401 not signed in, 403 not the owner, 404 not found |

**Request body**

```text
None
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## POST /api/playlists/:id/songs

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | profile/playlists, add to playlist menu |
| Authentication | Required |
| Permissions | Owner only |
| Path parameters | `id` (playlist ID) |
| Query parameters | None |
| Possible status codes | 204 added, 400 invalid input, 401 not signed in, 403 not the owner, 404 not found |

**Request body**

```jsonc
{ "songIds": [101, 102] } // an album sends all its tracks
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## PUT /api/playlists/:id/songs

| Key | Value |
| --- | --- |
| Method | PUT |
| Usage in page(s) | profile/playlists |
| Authentication | Required |
| Permissions | Owner only |
| Path parameters | `id` (playlist ID) |
| Query parameters | None |
| Possible status codes | 204 saved, 400 songs do not match the playlist, 401 not signed in, 403 not the owner, 404 not found |

**Request body**

```jsonc
{ "songIds": [102, 101] } // all songs, in the new order
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## DELETE /api/playlists/:id/songs

| Key | Value |
| --- | --- |
| Method | DELETE |
| Usage in page(s) | profile/playlists, add to playlist menu |
| Authentication | Required |
| Permissions | Owner only |
| Path parameters | `id` (playlist ID) |
| Query parameters | `songIds` (required, e.g. 101,102) |
| Possible status codes | 204 removed, 400 no song IDs, 401 not signed in, 403 not the owner, 404 not found |

**Request body**

```text
None
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## POST /api/playlists/:id/save

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | playlists, playlist |
| Authentication | Required |
| Permissions | People allowed to see it, but not the owner |
| Path parameters | `id` (playlist ID) |
| Query parameters | None |
| Possible status codes | 204 saved, 401 not signed in, 403 own playlist, 404 not found or private |

**Request body**

```text
None
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## DELETE /api/playlists/:id/save

| Key | Value |
| --- | --- |
| Method | DELETE |
| Usage in page(s) | playlists, playlist, profile/playlists |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | `id` (playlist ID) |
| Query parameters | None |
| Possible status codes | 204 removed, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## GET /api/users

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | profile/community |
| Authentication | Required |
| Permissions | Any user. Blocked users do not show |
| Path parameters | None |
| Query parameters | `q` (name, empty = suggested members), `page` |
| Possible status codes | 200 OK, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```json
{ "users": [{ "id": "u2", "name": "Ben Lee", "imageUrl": null, "isFollowing": false }], "hasMore": false }
```

[Back to Overview](#overview)

## GET /api/users/:id

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | user, settings |
| Authentication | Not required. Signed-in users also see `isFollowing` |
| Permissions | Private profile shows name, photo and description only |
| Path parameters | `id` (user ID) |
| Query parameters | None |
| Possible status codes | 200 OK, 404 not found |

**Request body**

```text
None
```

**Response structure**

```jsonc
{
  "id": "u2",
  "name": "Ben Lee",
  "imageUrl": null,
  "description": "Rock fan",
  "isFollowing": false,
  "isPrivate": false, // true = the fields below are left out
  "followerCount": 3,
  "followingCount": 2,
  "interests": ["Rock"],
  "listened": [{ "type": "song", "id": 101, "title": "Sky", "artist": "Amy", "imageUrl": null }],
  "liked": [], // same shape as listened
  "reviewed": [] // same shape, plus rating
}
```

[Back to Overview](#overview)

## POST /api/users/:id/follow

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | user, profile/community |
| Authentication | Required |
| Permissions | Any user, but not when one blocked the other |
| Path parameters | `id` (user ID) |
| Query parameters | None |
| Possible status codes | 204 followed, 400 own account, 401 not signed in, 403 blocked, 404 not found |

**Request body**

```text
None
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## DELETE /api/users/:id/follow

| Key | Value |
| --- | --- |
| Method | DELETE |
| Usage in page(s) | user, profile/community |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | `id` (user ID) |
| Query parameters | None |
| Possible status codes | 204 unfollowed, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## POST /api/users/:id/block

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | profile/community |
| Authentication | Required |
| Permissions | Any user |
| Path parameters | `id` (user ID) |
| Query parameters | None |
| Possible status codes | 204 blocked, 400 own account, 401 not signed in, 404 not found |

**Request body**

```text
None
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## DELETE /api/users/:id/block

| Key | Value |
| --- | --- |
| Method | DELETE |
| Usage in page(s) | profile/community |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | `id` (user ID) |
| Query parameters | None |
| Possible status codes | 204 unblocked, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```text
None
```

[Back to Overview](#overview)

## GET /api/me/community

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | profile/community |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | `type` (following, followers, blocked), `page` |
| Possible status codes | 200 OK, 400 invalid filter, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```json
{ "users": [{ "id": "u2", "name": "Ben Lee", "imageUrl": null }], "hasMore": false }
```

[Back to Overview](#overview)

## GET /api/me/feed

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | social |
| Authentication | Required |
| Permissions | Only items the user is allowed to see |
| Path parameters | None |
| Query parameters | `before` (time of the last item, to load more) |
| Possible status codes | 200 OK, 400 invalid time, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```jsonc
{
  "items": [
    {
      "type": "review", // review, like, listen, follow or playlist
      "user": { "id": "u2", "name": "Ben Lee", "imageUrl": null },
      "createdAt": "2026-12-19T08:00:00Z",
      "media": { "type": "song", "id": 101, "title": "Sky", "artist": "Amy", "imageUrl": null },
      "review": { "id": "r1", "rating": 4.5, "text": "Nice", "likeCount": 5, "isLiked": false }
      // follow has "followed", playlist has "playlist"
    }
  ],
  "hasMore": true
}
```

[Back to Overview](#overview)

## GET /api/me/notifications

| Key | Value |
| --- | --- |
| Method | GET |
| Usage in page(s) | header |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 200 OK, 401 not signed in |

**Request body**

```text
None
```

**Response structure**

```jsonc
{
  "notifications": [
    {
      "id": "n1",
      "type": "follow", // follow or review_like
      "user": { "id": "u2", "name": "Ben Lee", "imageUrl": null },
      "isRead": false,
      "createdAt": "2026-12-19T08:00:00Z"
    },
    {
      "id": "n2",
      "type": "review_like",
      "user": { "id": "u3", "name": "Amy Chan", "imageUrl": null },
      "isRead": true,
      "createdAt": "2026-12-18T08:00:00Z",
      "media": { "type": "song", "id": 101, "title": "Sky", "artist": "Amy", "imageUrl": null }
    }
  ]
}
```

[Back to Overview](#overview)

## POST /api/me/notifications/read

| Key | Value |
| --- | --- |
| Method | POST |
| Usage in page(s) | header |
| Authentication | Required |
| Permissions | Own data only |
| Path parameters | None |
| Query parameters | None |
| Possible status codes | 204 saved, 400 invalid input, 401 not signed in |

**Request body**

```jsonc
{ "ids": ["n1"] } // only the ones shown in the list
```

**Response structure**

```text
None
```

[Back to Overview](#overview)
