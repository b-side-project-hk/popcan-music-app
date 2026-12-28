# Overview

| Table | Purpose | Important relationships |
| --- | --- | --- |
| [public.users](#publicusers) | Stores accounts, profiles and settings | Has many playlists, reviews, likes and listens. Deleting a user deletes all their rows |
| [public.sessions](#publicsessions) | Stores who is signed in | Belongs to a user |
| [public.accounts](#publicaccounts) | Stores sign-in methods: password or Google | Belongs to a user |
| [public.verifications](#publicverifications) | Stores hashed email codes | Linked by email, not by user |
| [public.rate_limits](#publicrate_limits) | Counts sign-in tries (password tries and code requests) | None |
| [public.user_interests](#publicuser_interests) | Stores interests shown on a user's profile | Belongs to a user |
| [public.follows](#publicfollows) | Stores who follows who | Links two users |
| [public.blocks](#publicblocks) | Stores who blocked who | Links two users |
| [public.likes](#publiclikes) | Stores liked songs and albums | Belongs to a user, and to one song or album |
| [public.listens](#publiclistens) | Stores songs and albums marked as listened | Belongs to a user, and to one song or album |
| [public.reviews](#publicreviews) | Stores published reviews | Belongs to a user, and to one song or album |
| [public.review_drafts](#publicreview_drafts) | Stores reviews not published yet | Belongs to a user, and to one song or album |
| [public.review_likes](#publicreview_likes) | Stores liked reviews | Links a user and a review |
| [public.playlists](#publicplaylists) | Stores playlists | Belongs to a user, has many songs |
| [public.playlist_songs](#publicplaylist_songs) | Stores songs in a playlist | Links a playlist and a song |
| [public.playlist_saves](#publicplaylist_saves) | Stores saved playlists | Links a user and a playlist |
| [public.notifications](#publicnotifications) | Stores new follower and review like alerts | Belongs to a user, caused by another user |
| [public.recent_searches](#publicrecent_searches) | Stores search results a user opened | Belongs to a user, and to one song, album, artist or playlist |
| [public.etl_runs](#publicetl_runs) | Records data pipeline runs | Has many raw and curated rows |
| [curated.songs](#curatedsongs) | Stores clean songs shown in the app | Has many artists, through songs_artists_roles |
| [curated.albums](#curatedalbums) | Stores albums | Has many songs and artists |
| [curated.albums_songs](#curatedalbums_songs) | Stores album track lists | Links an album and a song |
| [curated.albums_artists](#curatedalbums_artists) | Stores album artists | Links an album and an artist |
| [curated.artists](#curatedartists) | Stores singers, writers and producers | Has many songs, through songs_artists_roles |
| [curated.artist_aliases](#curatedartist_aliases) | Stores every spelling of an artist name | Belongs to an artist |
| [curated.roles](#curatedroles) | Stores credit roles | Has many song credits |
| [curated.songs_artists_roles](#curatedsongs_artists_roles) | Stores song credits | Links a song, an artist and a role |
| [curated.chinese_chart_issues](#curatedchinese_chart_issues) | Stores weekly charts | Has many chart items |
| [curated.chinese_chart_items](#curatedchinese_chart_items) | Stores songs in a weekly chart | Belongs to a chart issue, linked to a song by song_id_903 |
| [raw.songs](#rawsongs) | Stores songs as they come from my903 | Becomes curated.songs, artists and credits |
| [raw.chinese_chart_issues](#rawchinese_chart_issues) | Stores charts as they come from my903 | Has many raw chart items |
| [raw.chinese_chart_items](#rawchinese_chart_items) | Stores chart songs as they come from my903 | Belongs to a raw chart issue |

# Tables

## public.users

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | uuid | Yes | gen_random_uuid() | [PK] User ID |
| email | text | Yes | — | Email, unique |
| email_verified | boolean | Yes | false | Email is confirmed |
| name | text | Yes | — | Full name, needed by Better Auth |
| first_name | text | No | — | Max 50 letters |
| last_name | text | No | — | Max 50 letters |
| image_url | text | No | — | Profile photo link |
| description | text | No | — | Max 250 letters |
| gender | text | Yes | 'prefer_not_to_say' | female, male, custom or prefer_not_to_say |
| custom_gender | text | No | — | Text for custom gender |
| date_of_birth | date | No | — | Private |
| language | text | Yes | 'en' | en or zh-Hant |
| visibility | text | Yes | 'public' | public, followers or only_me |
| notifications_enabled | boolean | Yes | true | Notifications on or off |
| terms_accepted_at | timestamptz | No | — | When user agreed to terms |
| created_at | timestamptz | Yes | now() | When user joined |
| updated_at | timestamptz | Yes | now() | Last change |

[Back to overview](#overview)

## public.sessions

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | uuid | Yes | gen_random_uuid() | [PK] Session ID |
| user_id | uuid | Yes | — | [FK: users] Signed-in user |
| token | text | Yes | — | Session token, unique |
| expires_at | timestamptz | Yes | — | When session ends |
| ip_address | text | No | — | Device IP |
| user_agent | text | No | — | Browser and device |
| created_at | timestamptz | Yes | now() | When user signed in |
| updated_at | timestamptz | Yes | now() | Last change |

[Back to overview](#overview)

## public.accounts

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | uuid | Yes | gen_random_uuid() | [PK] Account ID |
| user_id | uuid | Yes | — | [FK: users] Owner |
| provider_id | text | Yes | — | credential or google |
| account_id | text | Yes | — | User's ID at the sign-in provider (e.g. Google)|
| password | text | No | — | Hashed password |
| access_token | text | No | — | Google token |
| refresh_token | text | No | — | Google refresh token |
| id_token | text | No | — | Google ID token |
| access_token_expires_at | timestamptz | No | — | When access token ends (for Google only) |
| refresh_token_expires_at | timestamptz | No | — | When refresh token ends (for Google only) |
| scope | text | No | — | Google permissions |
| created_at | timestamptz | Yes | now() | When method was added |
| updated_at | timestamptz | Yes | now() | Last change |

[Back to overview](#overview)

## public.verifications

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | uuid | Yes | gen_random_uuid() | [PK] Verification ID |
| identifier | text | Yes | — | Email and code purpose |
| value | text | Yes | — | Hashed code and try count |
| expires_at | timestamptz | Yes | — | When code stops working |
| created_at | timestamptz | Yes | now() | When code was made |
| updated_at | timestamptz | Yes | now() | Last change |

[Back to overview](#overview)

## public.rate_limits

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | uuid | Yes | gen_random_uuid() | [PK] Rate limit ID |
| key | text | Yes | — | Who and what is limited, unique |
| count | integer | Yes | — | Number of tries |
| last_request | bigint | Yes | — | Last try, in milliseconds |

[Back to overview](#overview)

## public.user_interests

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| user_id | uuid | Yes | — | [PK, FK: users] Owner |
| name | text | Yes | — | [PK] One interest, max 10 per user |

[Back to overview](#overview)

## public.follows

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| follower_id | uuid | Yes | — | [PK, FK: users] Who follows |
| followed_id | uuid | Yes | — | [PK, FK: users] Who is followed |
| created_at | timestamptz | Yes | now() | When followed |

[Back to overview](#overview)

## public.blocks

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| blocker_id | uuid | Yes | — | [PK, FK: users] Who blocks |
| blocked_id | uuid | Yes | — | [PK, FK: users] Who is blocked |
| created_at | timestamptz | Yes | now() | When blocked |

[Back to overview](#overview)

## public.likes

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | uuid | Yes | gen_random_uuid() | [PK] Like ID |
| user_id | uuid | Yes | — | [FK: users] Who liked |
| song_id | integer | No | — | [FK: curated.songs] Liked song, once per user |
| album_id | integer | No | — | [FK: curated.albums] Liked album, once per user |
| created_at | timestamptz | Yes | now() | When liked |

[Back to overview](#overview)

## public.listens

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | uuid | Yes | gen_random_uuid() | [PK] Listen ID |
| user_id | uuid | Yes | — | [FK: users] Who listened |
| song_id | integer | No | — | [FK: curated.songs] Listened song, once per user |
| album_id | integer | No | — | [FK: curated.albums] Listened album, once per user |
| created_at | timestamptz | Yes | now() | When marked |

[Back to overview](#overview)

## public.reviews

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | uuid | Yes | gen_random_uuid() | [PK] Review ID |
| user_id | uuid | Yes | — | [FK: users] Writer |
| song_id | integer | No | — | [FK: curated.songs] Reviewed song, once per user |
| album_id | integer | No | — | [FK: curated.albums] Reviewed album, once per user |
| rating | numeric(2,1) | Yes | — | 1 to 5, half steps |
| text | text | Yes | — | Max 2000 letters |
| visibility | text | Yes | 'public' | public, followers or only_me |
| created_at | timestamptz | Yes | now() | When published |
| updated_at | timestamptz | Yes | now() | Last edit |

[Back to overview](#overview)

## public.review_drafts

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | uuid | Yes | gen_random_uuid() | [PK] Draft ID |
| user_id | uuid | Yes | — | [FK: users] Writer |
| song_id | integer | No | — | [FK: curated.songs] Song, one draft per user |
| album_id | integer | No | — | [FK: curated.albums] Album, one draft per user |
| rating | numeric(2,1) | No | — | 1 to 5, half steps |
| text | text | No | — | Max 2000 letters |
| visibility | text | Yes | 'public' | public, followers or only_me |
| created_at | timestamptz | Yes | now() | When started |
| updated_at | timestamptz | Yes | now() | Last save |

[Back to overview](#overview)

## public.review_likes

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| user_id | uuid | Yes | — | [PK, FK: users] Who liked |
| review_id | uuid | Yes | — | [PK, FK: reviews] Liked review |
| created_at | timestamptz | Yes | now() | When liked |

[Back to overview](#overview)

## public.playlists

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | uuid | Yes | gen_random_uuid() | [PK] Playlist ID |
| user_id | uuid | Yes | — | [FK: users] Creator |
| name | text | Yes | — | Max 80 letters |
| description | text | No | — | Max 250 letters |
| visibility | text | Yes | 'public' | public, followers or only_me |
| created_at | timestamptz | Yes | now() | When created |
| updated_at | timestamptz | Yes | now() | Last change |

[Back to overview](#overview)

## public.playlist_songs

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| playlist_id | uuid | Yes | — | [PK, FK: playlists] Playlist |
| song_id | integer | Yes | — | [PK, FK: curated.songs] Song |
| position | integer | Yes | — | Order in playlist |
| created_at | timestamptz | Yes | now() | When added |

[Back to overview](#overview)

## public.playlist_saves

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| user_id | uuid | Yes | — | [PK, FK: users] Who saved |
| playlist_id | uuid | Yes | — | [PK, FK: playlists] Saved playlist |
| created_at | timestamptz | Yes | now() | When saved |

[Back to overview](#overview)

## public.notifications

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | uuid | Yes | gen_random_uuid() | [PK] Notification ID |
| user_id | uuid | Yes | — | [FK: users] Who gets it |
| actor_id | uuid | Yes | — | [FK: users] Who caused it |
| type | text | Yes | — | follow or review_like |
| review_id | uuid | No | — | [FK: reviews] Liked review |
| is_read | boolean | Yes | false | User has seen it |
| created_at | timestamptz | Yes | now() | When it happened |

[Back to overview](#overview)

## public.recent_searches

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | uuid | Yes | gen_random_uuid() | [PK] Recent search ID |
| user_id | uuid | Yes | — | [FK: users] Who searched |
| song_id | integer | No | — | [FK: curated.songs] Opened song, once per user |
| album_id | integer | No | — | [FK: curated.albums] Opened album, once per user |
| artist_id | integer | No | — | [FK: curated.artists] Opened artist, once per user |
| playlist_id | uuid | No | — | [FK: playlists] Opened playlist, once per user |
| searched_at | timestamptz | Yes | now() | Last opened |

[Back to overview](#overview)

## public.etl_runs

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| batch_id | integer | Yes | Identity | [PK] Run ID |
| stage | text | Yes | — | fetch or transform |
| status | text | Yes | — | running, completed or failed |
| finished_at | timestamptz | No | — | When run ended |

[Back to overview](#overview)

## curated.songs

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | integer | Yes | Identity | [PK] Song ID |
| song_name | text | Yes | — | Song title |
| release_date | date | Yes | — | Date of publish_time, in Hong Kong time |
| publish_time | timestamptz | No | — | my903 publish time (schedule_ts) |
| description_text | text | No | — | Song intro |
| lyric | text | No | — | Lyrics |
| image_url | text | No | — | Cover link in R2 |
| youtube_id | text | No | — | YouTube video ID |
| spotify_url | text | No | — | Spotify link |
| apple_music_url | text | No | — | Apple Music link |
| article_id_903 | integer | No | — | my903 article ID, unique |
| song_id_903 | integer | No | — | my903 song ID, unique |
| ingested_at | timestamptz | Yes | now() | When saved |
| batch_id | integer | No | — | Pipeline run |

[Back to overview](#overview)

## curated.albums

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | integer | Yes | Identity | [PK] Album ID |
| album_name | text | Yes | — | Album title |
| release_date | date | Yes | — | Release date |
| image_url | text | No | — | Cover link in R2 |
| spotify_url | text | No | — | Spotify link |
| apple_music_url | text | No | — | Apple Music link |
| ingested_at | timestamptz | Yes | now() | When saved |
| batch_id | integer | No | — | Pipeline run |

[Back to overview](#overview)

## curated.albums_songs

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| album_id | integer | Yes | — | [PK, FK: curated.albums] Album |
| song_id | integer | Yes | — | [PK, FK: curated.songs] Song |
| track_number | integer | Yes | — | Order in album |

[Back to overview](#overview)

## curated.albums_artists

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| album_id | integer | Yes | — | [PK, FK: curated.albums] Album |
| artist_id | integer | Yes | — | [PK, FK: curated.artists] Artist |
| position | integer | Yes | — | Order of names |

[Back to overview](#overview)

## curated.artists

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | integer | Yes | Identity | [PK] Artist ID |
| name | text | Yes | — | Artist name, unique |
| chinese_name | text | No | — | Chinese name |
| english_name | text | No | — | English name |
| description | text | No | — | Written by admin |
| image_url | text | No | — | Photo link |
| spotify_url | text | No | — | Spotify link |
| apple_music_url | text | No | — | Apple Music link |

[Back to overview](#overview)

## curated.artist_aliases

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| name | text | Yes | — | [PK] Name as my903 writes it, e.g. Robynn Yip |
| artist_id | integer | Yes | — | [FK: curated.artists] Artist this name means |

[Back to overview](#overview)

## curated.roles

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | integer | Yes | Identity | [PK] Role ID |
| role_name | text | Yes | — | e.g. singer, composer, unique |

[Back to overview](#overview)

## curated.songs_artists_roles

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | integer | Yes | Identity | [PK] Credit ID |
| song_id | integer | Yes | — | [FK: curated.songs] Song |
| artist_id | integer | Yes | — | [FK: curated.artists] Artist |
| role_id | integer | Yes | — | [FK: curated.roles] Role, once per song and artist |
| work_group_index | integer | No | — | Order within the role |

[Back to overview](#overview)

## curated.chinese_chart_issues

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | integer | Yes | Identity | [PK] Chart ID |
| article_id | integer | No | — | my903 article ID, unique |
| chart_week_id_903 | integer | No | — | my903 week ID, unique |
| year | integer | No | — | Chart year |
| week | integer | No | — | Chart week |
| title | text | Yes | — | Chart title |
| publish_time | timestamptz | No | — | When published |
| last_update_datetime | timestamptz | No | — | Last my903 update |
| ingested_at | timestamptz | Yes | now() | When saved |
| batch_id | integer | No | — | Pipeline run |

[Back to overview](#overview)

## curated.chinese_chart_items

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | integer | Yes | Identity | [PK] Chart item ID |
| issue_id | integer | Yes | — | [FK: curated.chinese_chart_issues] Chart |
| rank | integer | Yes | — | Rank this week |
| last_week_rank | integer | No | — | Rank last week |
| song_id_903 | integer | No | — | my903 song ID |
| audio_url | text | No | — | Audio link |
| ingested_at | timestamptz | Yes | now() | When saved |
| batch_id | integer | No | — | Pipeline run |

[Back to overview](#overview)

## raw.songs

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | integer | Yes | Identity | [PK] Raw song ID |
| song_name | text | No | — | Song title |
| publish_time | timestamptz | No | — | my903 publish time (schedule_ts) |
| singer | text[] | No | — | Singer names |
| composer | text[] | No | — | Composer names |
| arranger | text[] | No | — | Arranger names |
| lyricist | text[] | No | — | Lyricist names |
| producer | text[] | No | — | Producer names |
| description_text | text | No | — | Song intro |
| lyric | text | No | — | Lyrics |
| image_url | text | No | — | my903 image link |
| youtube_id | text | No | — | YouTube video ID |
| article_id_903 | integer | No | — | my903 article ID, unique |
| song_id_903 | integer | No | — | my903 song ID, unique |
| ingested_at | timestamptz | Yes | now() | When fetched |
| batch_id | integer | No | — | Pipeline run |

[Back to overview](#overview)

## raw.chinese_chart_issues

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | integer | Yes | Identity | [PK] Raw chart ID |
| article_id | integer | No | — | my903 article ID, unique |
| chart_week_id_903 | integer | No | — | my903 week ID, unique |
| title | text | Yes | — | Chart title |
| publish_time | timestamptz | No | — | When published |
| last_update_datetime | timestamptz | No | — | Last my903 update |
| ingested_at | timestamptz | Yes | now() | When fetched |
| batch_id | integer | No | — | Pipeline run |

[Back to overview](#overview)

## raw.chinese_chart_items

| Column | PostgreSQL type | Required? | Default | Description |
| --- | --- | --- | --- | --- |
| id | integer | Yes | Identity | [PK] Raw chart item ID |
| issue_id | integer | Yes | — | [FK: raw.chinese_chart_issues] Raw chart |
| rank | integer | Yes | — | Rank this week |
| last_week_rank | integer | No | — | Rank last week |
| song_id_903 | integer | No | — | my903 song ID |
| song_name | text | No | — | Song title |
| audio_url | text | No | — | Audio link |
| ingested_at | timestamptz | Yes | now() | When fetched |
| batch_id | integer | No | — | Pipeline run |

[Back to overview](#overview)
