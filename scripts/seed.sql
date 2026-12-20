-- Copies the rows of the dump into our tables. Run by scripts/seed.mts.
-- The dump has its own database (:dump_db), and postgres_fdw reads it.
-- Rows keep their IDs. Running it again updates the same rows.

BEGIN;

CREATE EXTENSION postgres_fdw;
CREATE SERVER seed_dump FOREIGN DATA WRAPPER postgres_fdw
  OPTIONS (dbname :'dump_db');
CREATE USER MAPPING FOR CURRENT_USER SERVER seed_dump;
CREATE SCHEMA dump_public;
CREATE SCHEMA dump_raw;
CREATE SCHEMA dump_curated;
IMPORT FOREIGN SCHEMA public FROM SERVER seed_dump INTO dump_public;
IMPORT FOREIGN SCHEMA raw FROM SERVER seed_dump INTO dump_raw;
IMPORT FOREIGN SCHEMA curated FROM SERVER seed_dump INTO dump_curated;

-- The dump also has "embed" runs, which our table does not know.
INSERT INTO public.etl_runs (batch_id, stage, status, finished_at)
SELECT batch_id, stage, status, finished_at
FROM dump_public.etl_runs
WHERE stage IN ('fetch', 'transform')
ON CONFLICT (batch_id) DO UPDATE SET
  stage = excluded.stage,
  status = excluded.status,
  finished_at = excluded.finished_at;

INSERT INTO raw.songs (
  id, song_name, publish_time, singer, composer, arranger, lyricist, producer,
  description_text, lyric, image_url, youtube_id, article_id_903, song_id_903,
  ingested_at, batch_id
)
SELECT
  id, song_name, publish_time, singer, composer, arranger, lyricist, producer,
  description_text, lyric, image_url, youtube_id, article_id_903, song_id_903,
  ingested_at, batch_id
FROM dump_raw.songs
ON CONFLICT (id) DO UPDATE SET
  song_name = excluded.song_name,
  publish_time = excluded.publish_time,
  singer = excluded.singer,
  composer = excluded.composer,
  arranger = excluded.arranger,
  lyricist = excluded.lyricist,
  producer = excluded.producer,
  description_text = excluded.description_text,
  lyric = excluded.lyric,
  image_url = excluded.image_url,
  youtube_id = excluded.youtube_id,
  article_id_903 = excluded.article_id_903,
  song_id_903 = excluded.song_id_903,
  ingested_at = excluded.ingested_at,
  batch_id = excluded.batch_id;

INSERT INTO raw.chinese_chart_issues (
  id, article_id, chart_week_id_903, title, publish_time,
  last_update_datetime, ingested_at, batch_id
)
SELECT
  id, article_id, chart_week_id_903, title, publish_time,
  last_update_datetime, ingested_at, batch_id
FROM dump_raw.chinese_chart_issues
ON CONFLICT (id) DO UPDATE SET
  article_id = excluded.article_id,
  chart_week_id_903 = excluded.chart_week_id_903,
  title = excluded.title,
  publish_time = excluded.publish_time,
  last_update_datetime = excluded.last_update_datetime,
  ingested_at = excluded.ingested_at,
  batch_id = excluded.batch_id;

INSERT INTO raw.chinese_chart_items (
  id, issue_id, rank, last_week_rank, song_id_903, song_name, audio_url,
  ingested_at, batch_id
)
SELECT
  id, issue_id, rank, last_week_rank, song_id_903, song_name, audio_url,
  ingested_at, batch_id
FROM dump_raw.chinese_chart_items
ON CONFLICT (id) DO UPDATE SET
  issue_id = excluded.issue_id,
  rank = excluded.rank,
  last_week_rank = excluded.last_week_rank,
  song_id_903 = excluded.song_id_903,
  song_name = excluded.song_name,
  audio_url = excluded.audio_url,
  ingested_at = excluded.ingested_at,
  batch_id = excluded.batch_id;

INSERT INTO curated.roles (id, role_name)
SELECT id, role_name FROM dump_curated.roles
ON CONFLICT (id) DO UPDATE SET role_name = excluded.role_name;

INSERT INTO curated.artists (id, name)
SELECT id, name FROM dump_curated.artists
ON CONFLICT (id) DO UPDATE SET name = excluded.name;

-- The newest songs get recent times, so "New Hits" is not empty.
-- Covers are the local pictures. A song without a file has no picture.
WITH newest AS (
  SELECT id, row_number() OVER (ORDER BY publish_time DESC, id DESC) - 1 AS age
  FROM dump_curated.songs
  ORDER BY publish_time DESC, id DESC
  LIMIT :new_song_count
)
INSERT INTO curated.songs (
  id, song_name, release_date, publish_time, description_text, lyric,
  image_url, youtube_id, article_id_903, song_id_903, ingested_at, batch_id
)
SELECT
  song.id, song.song_name,
  (times.publish_time AT TIME ZONE 'Asia/Hong_Kong')::date, times.publish_time,
  song.description_text, song.lyric,
  :'image_url_prefix' || picture.name,
  song.youtube_id, song.article_id_903, song.song_id_903, song.ingested_at,
  song.batch_id
FROM dump_curated.songs AS song
LEFT JOIN newest ON newest.id = song.id
LEFT JOIN pg_ls_dir(:'images_dir') AS picture (name)
  ON picture.name = 'img-article-' || song.article_id_903 || '.jpg'
CROSS JOIN LATERAL (
  SELECT coalesce(
    now() - newest.age * make_interval(hours => :new_song_gap_hours),
    song.publish_time
  ) AS publish_time
) AS times
ON CONFLICT (id) DO UPDATE SET
  song_name = excluded.song_name,
  release_date = excluded.release_date,
  publish_time = excluded.publish_time,
  description_text = excluded.description_text,
  lyric = excluded.lyric,
  image_url = excluded.image_url,
  youtube_id = excluded.youtube_id,
  article_id_903 = excluded.article_id_903,
  song_id_903 = excluded.song_id_903,
  ingested_at = excluded.ingested_at,
  batch_id = excluded.batch_id;

INSERT INTO curated.songs_artists_roles (
  id, song_id, artist_id, role_id, work_group_index
)
SELECT id, song_id, artist_id, role_id, work_group_index
FROM dump_curated.songs_artists_roles
ON CONFLICT (id) DO UPDATE SET
  song_id = excluded.song_id,
  artist_id = excluded.artist_id,
  role_id = excluded.role_id,
  work_group_index = excluded.work_group_index;

INSERT INTO curated.chinese_chart_issues (
  id, article_id, chart_week_id_903, year, week, title, publish_time,
  last_update_datetime, ingested_at, batch_id
)
SELECT
  id, article_id, chart_week_id_903, year, week, title, publish_time,
  last_update_datetime, ingested_at, batch_id
FROM dump_curated.chinese_chart_issues
ON CONFLICT (id) DO UPDATE SET
  article_id = excluded.article_id,
  chart_week_id_903 = excluded.chart_week_id_903,
  year = excluded.year,
  week = excluded.week,
  title = excluded.title,
  publish_time = excluded.publish_time,
  last_update_datetime = excluded.last_update_datetime,
  ingested_at = excluded.ingested_at,
  batch_id = excluded.batch_id;

INSERT INTO curated.chinese_chart_items (
  id, issue_id, rank, last_week_rank, song_id_903, audio_url, ingested_at,
  batch_id
)
SELECT
  id, issue_id, rank, last_week_rank, song_id_903, audio_url, ingested_at,
  batch_id
FROM dump_curated.chinese_chart_items
ON CONFLICT (id) DO UPDATE SET
  issue_id = excluded.issue_id,
  rank = excluded.rank,
  last_week_rank = excluded.last_week_rank,
  song_id_903 = excluded.song_id_903,
  audio_url = excluded.audio_url,
  ingested_at = excluded.ingested_at,
  batch_id = excluded.batch_id;

-- my903 has no albums. The demo albums are for trying the album page.
-- They belong to the artists with the most songs, and have IDs from 1.
CREATE TEMP TABLE demo_tracks ON COMMIT DROP AS
WITH sung AS (
  SELECT credit.artist_id, song.id AS song_id, song.publish_time
  FROM dump_curated.songs_artists_roles AS credit
  JOIN dump_curated.roles AS role ON role.id = credit.role_id
  JOIN dump_curated.songs AS song ON song.id = credit.song_id
  WHERE role.role_name = 'singer'
),
demo_albums AS (
  SELECT
    artist_id,
    row_number() OVER (ORDER BY count(*) DESC, artist_id) AS album_id
  FROM sung
  GROUP BY artist_id
  HAVING count(*) >= :min_album_songs
  ORDER BY album_id
  LIMIT :demo_album_count
),
tracks AS (
  SELECT
    album_id::integer, artist_id, song_id,
    row_number() OVER (
      PARTITION BY album_id ORDER BY publish_time, song_id
    )::integer AS track_number
  FROM demo_albums
  JOIN sung USING (artist_id)
)
SELECT * FROM tracks WHERE track_number <= :max_album_songs;

INSERT INTO curated.albums (id, album_name, release_date)
SELECT track.album_id, artist.name || ' (demo)', max(song.release_date)
FROM demo_tracks AS track
JOIN curated.artists AS artist ON artist.id = track.artist_id
JOIN curated.songs AS song ON song.id = track.song_id
GROUP BY track.album_id, artist.name
ON CONFLICT (id) DO UPDATE SET
  album_name = excluded.album_name,
  release_date = excluded.release_date;

DELETE FROM curated.albums_songs
WHERE album_id IN (SELECT album_id FROM demo_tracks);
INSERT INTO curated.albums_songs (album_id, song_id, track_number)
SELECT album_id, song_id, track_number FROM demo_tracks;

DELETE FROM curated.albums_artists
WHERE album_id IN (SELECT album_id FROM demo_tracks);
INSERT INTO curated.albums_artists (album_id, artist_id, position)
SELECT DISTINCT album_id, artist_id, 1 FROM demo_tracks;

-- New rows must get IDs after the ones we copied.
SELECT setval(pg_get_serial_sequence(name, id_column), last_id)
FROM (
  SELECT 'public.etl_runs' AS name, 'batch_id' AS id_column, max(batch_id) AS last_id FROM public.etl_runs
  UNION ALL SELECT 'raw.songs', 'id', max(id) FROM raw.songs
  UNION ALL SELECT 'raw.chinese_chart_issues', 'id', max(id) FROM raw.chinese_chart_issues
  UNION ALL SELECT 'raw.chinese_chart_items', 'id', max(id) FROM raw.chinese_chart_items
  UNION ALL SELECT 'curated.roles', 'id', max(id) FROM curated.roles
  UNION ALL SELECT 'curated.artists', 'id', max(id) FROM curated.artists
  UNION ALL SELECT 'curated.songs', 'id', max(id) FROM curated.songs
  UNION ALL SELECT 'curated.songs_artists_roles', 'id', max(id) FROM curated.songs_artists_roles
  UNION ALL SELECT 'curated.chinese_chart_issues', 'id', max(id) FROM curated.chinese_chart_issues
  UNION ALL SELECT 'curated.chinese_chart_items', 'id', max(id) FROM curated.chinese_chart_items
  UNION ALL SELECT 'curated.albums', 'id', max(id) FROM curated.albums
) AS last_ids;

DROP SCHEMA dump_public, dump_raw, dump_curated CASCADE;
DROP EXTENSION postgres_fdw CASCADE;

COMMIT;
