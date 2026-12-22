---
id: TASK-00003
status: finished
depends_on: [TASK-00002]
---

# TASK-00003: Fill the dev database with real songs

## Goal

`pnpm db:seed` fills the dev database with the songs, artists, credits, charts and pictures in `mock_data`. Pages can then be built with real data, without the data pipeline.

## Read first

- `docs/004-db-schema.md`: `curated.songs`, `curated.albums`, `curated.albums_songs`, `curated.albums_artists`, `curated.artists`, `curated.roles`, `curated.songs_artists_roles`, `public.etl_runs`
- `docs/001-business-needs.md`: `all-pages`
- `docs/adr/0003-let-drizzle-own-all-tables.md`
- `docs/adr/0004-leave-out-two-foreign-keys.md`

## Requirements

- After `pnpm db:migrate` and `pnpm db:seed`, the dev database has:
  - 3,549 songs, 3,878 artists, 7 roles and 22,389 credits in `curated`
  - 3,549 songs in `raw`
  - 193 charts and 3,860 chart items, in both `raw` and `curated`
  - 7 rows in `public.etl_runs`
- Songs, artists and credits keep their IDs from the dump. A new row added later gets a free ID.
- `release_date` is the date of `publish_time` in Hong Kong time.
- The 20 newest songs get a `publish_time` within the last 7 days. All other songs keep their date.
- 3,545 songs have the `image_url` `/mock-images/img-article-<article_id_903>.jpg`. The 4 songs without a file have no `image_url`.
- `http://localhost:3000/mock-images/img-article-1591.jpg` shows a picture while `pnpm dev` runs.
- There are 12 demo albums. Each has one artist, 6 to 10 songs by that artist in track order, no picture, and `(demo)` in its name.
- Running `pnpm db:seed` again gives the same counts, and does not delete users, likes, reviews or playlists.
- The command stops with a clear message when the dump is missing, when the database is not running, or when `DATABASE_URL` is not on `localhost`.
- `git status` is clean after seeding.

## Out of scope

- Changes in `apps/etl`. The data pipeline is not part of this work.
- Demo members, likes and reviews: TASK-00020.
- Fixing bad names in the data, e.g. `&reg;` or `Rap: A & B`. The data pipeline must do that later.

## New packages

None

## Notes

- Use `mock_data/no_embeddings.dump`. `mock_data/songs.dump` is empty (0 bytes), so do not use it.
- The dump is a Postgres 18 "custom" file with the old tables. It has no albums, no `release_date`, and artists have only an ID and a name. So do not restore it over our tables. Restore it into a temporary database in the same container, copy the rows with SQL, then drop the temporary database.
- `psql` and `pg_restore` are not installed on this computer. Run them inside the database container. Give the container `mock_data` as a read-only folder.
- Insert with "on conflict do update", so the seed can run again while likes and reviews point to songs.
- `public.etl_runs` in the dump also has 9 `embed` runs. Leave them out, because our table only knows `fetch` and `transform`.
- The newest song in the dump is from August 2026. Without the new dates, "New Hits" on the home page would always be empty.
- The 4 songs without a picture have the article IDs 6779, 6780, 6781 and 6784.
- The pictures are 429 MB. Do not copy them. Let the seed create the link `apps/web/public/mock-images` to `mock_data/article_images`, and add it to `.gitignore`. If Next.js does not follow the link, copy the files there instead and say so in the report.
- The dump has no albums, because my903 does not have them. The demo albums are only for trying the album page.
- The seed is a script in `scripts/`. Check the counts with queries, and put the results in the report.
