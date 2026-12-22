-- Moves the newest songs to recent times, so "New Hits" is not empty.
-- Run by scripts/seed.mts. Running it again gives the same order.

BEGIN;

WITH newest AS (
  SELECT id, row_number() OVER (ORDER BY publish_time DESC, id DESC) - 1 AS age
  FROM curated.songs
  WHERE publish_time IS NOT NULL
  ORDER BY publish_time DESC, id DESC
  LIMIT :new_song_count
),
times AS (
  SELECT id, now() - age * make_interval(hours => :new_song_gap_hours) AS time
  FROM newest
)
UPDATE curated.songs AS song SET
  publish_time = times.time,
  release_date = (times.time AT TIME ZONE 'Asia/Hong_Kong')::date
FROM times
WHERE times.id = song.id;

-- An album is as new as its newest song.
UPDATE curated.albums AS album SET release_date = (
  SELECT max(song.release_date)
  FROM curated.albums_songs AS track
  JOIN curated.songs AS song ON song.id = track.song_id
  WHERE track.album_id = album.id
)
WHERE EXISTS (
  SELECT 1 FROM curated.albums_songs WHERE album_id = album.id
);

COMMIT;
