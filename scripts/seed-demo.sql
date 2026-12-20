-- Adds 30 demo members with their activity. Run by scripts/seed.mts.
-- Members, accounts and interests keep their IDs and are updated.
-- The other demo rows are deleted and made again, so dates count from today.
-- Rows of other users are not changed.
-- Needs the variable :password_hash and at least 60 songs and 12 albums.

BEGIN;

CREATE TEMP TABLE demo_people (
  n integer PRIMARY KEY,
  first_name text NOT NULL,
  last_name text NOT NULL,
  is_chinese boolean NOT NULL
) ON COMMIT DROP;

INSERT INTO demo_people (n, first_name, last_name, is_chinese) VALUES
  (1, '大文', '陳', true), (2, '詩雅', '林', true), (3, '家豪', '黃', true),
  (4, '美玲', '張', true), (5, '志明', '李', true), (6, '雅婷', '王', true),
  (7, '俊傑', '劉', true), (8, '慧敏', '吳', true), (9, '子轩', '周', true),
  (10, '嘉欣', '何', true), (11, 'Amy', 'Chan', false),
  (12, 'Kevin', 'Lee', false), (13, 'Sophie', 'Wong', false),
  (14, 'Marcus', 'Tang', false), (15, 'Emily', 'Cheung', false),
  (16, 'Daniel', 'Ho', false), (17, 'Chloe', 'Lam', false),
  (18, 'Jason', 'Ng', false), (19, 'Grace', 'Yip', false),
  (20, 'Ryan', 'Leung', false), (21, 'Mia', 'Fung', false),
  (22, 'Ethan', 'Cheng', false), (23, 'Zoe', 'Lau', false),
  (24, 'Leo', 'Choi', false), (25, 'Hannah', 'Sit', false),
  (26, 'Oscar', 'Kwok', false), (27, 'Ivy', 'Mak', false),
  (28, 'Felix', 'Tsang', false), (29, 'Nora', 'Law', false),
  (30, 'Victor', 'Yu', false);

-- IDs come from the name, so they are the same on every run.
CREATE FUNCTION pg_temp.demo_id(label text) RETURNS uuid
  LANGUAGE sql IMMUTABLE AS $$ SELECT md5('demo-' || label)::uuid $$;

CREATE FUNCTION pg_temp.demo_user(n integer) RETURNS uuid
  LANGUAGE sql IMMUTABLE AS $$ SELECT pg_temp.demo_id('user-' || n) $$;

-- Same number for the same label on every run.
CREATE FUNCTION pg_temp.demo_hash(label text) RETURNS integer
  LANGUAGE sql IMMUTABLE AS $$ SELECT abs(hashtext('demo-' || label)) $$;

CREATE FUNCTION pg_temp.days_ago(days integer, hours integer DEFAULT 0)
  RETURNS timestamptz LANGUAGE sql STABLE AS
$$ SELECT now() - make_interval(days => days, hours => hours) $$;

-- Pools of real songs and albums, from the lowest ID.
CREATE TEMP TABLE demo_songs ON COMMIT DROP AS
SELECT id AS song_id, (row_number() OVER (ORDER BY id))::integer AS s
FROM curated.songs
ORDER BY id
LIMIT 60;

CREATE TEMP TABLE demo_albums ON COMMIT DROP AS
SELECT id AS album_id, (row_number() OVER (ORDER BY id))::integer AS a
FROM curated.albums
ORDER BY id
LIMIT 12;

-- Clear the old demo rows. Users, accounts and interests are updated below.
DELETE FROM public.notifications
WHERE user_id IN (SELECT pg_temp.demo_user(n) FROM demo_people)
  AND actor_id IN (SELECT pg_temp.demo_user(n) FROM demo_people);
DELETE FROM public.follows
WHERE follower_id IN (SELECT pg_temp.demo_user(n) FROM demo_people)
  AND followed_id IN (SELECT pg_temp.demo_user(n) FROM demo_people);
DELETE FROM public.blocks
WHERE blocker_id IN (SELECT pg_temp.demo_user(n) FROM demo_people)
  AND blocked_id IN (SELECT pg_temp.demo_user(n) FROM demo_people);
DELETE FROM public.likes
WHERE user_id IN (SELECT pg_temp.demo_user(n) FROM demo_people);
DELETE FROM public.listens
WHERE user_id IN (SELECT pg_temp.demo_user(n) FROM demo_people);
DELETE FROM public.reviews
WHERE user_id IN (SELECT pg_temp.demo_user(n) FROM demo_people);
DELETE FROM public.review_drafts
WHERE user_id IN (SELECT pg_temp.demo_user(n) FROM demo_people);
DELETE FROM public.review_likes
WHERE user_id IN (SELECT pg_temp.demo_user(n) FROM demo_people);
DELETE FROM public.playlist_saves
WHERE user_id IN (SELECT pg_temp.demo_user(n) FROM demo_people);
DELETE FROM public.playlists
WHERE user_id IN (SELECT pg_temp.demo_user(n) FROM demo_people);

-- Members. Private profiles are 2 of every 3, so only demo1 is always public.
INSERT INTO public.users (
  id, email, email_verified, name, first_name, last_name, description, gender,
  language, visibility, terms_accepted_at, created_at, updated_at
)
SELECT
  pg_temp.demo_user(n),
  'demo' || n || '@example.com',
  true,
  CASE WHEN is_chinese THEN last_name || first_name
    ELSE first_name || ' ' || last_name END,
  first_name,
  last_name,
  CASE WHEN n % 2 = 1 THEN 'Demo member ' || n || '. I like to listen to Cantopop and share my thoughts.' END,
  (ARRAY['female', 'male', 'prefer_not_to_say'])[n % 3 + 1],
  CASE WHEN is_chinese THEN 'zh-Hant' ELSE 'en' END,
  CASE WHEN n = 1 THEN 'public'
    ELSE (ARRAY['public', 'followers', 'only_me'])[n % 3 + 1] END,
  pg_temp.days_ago(n),
  pg_temp.days_ago(n),
  pg_temp.days_ago(n)
FROM demo_people
ON CONFLICT (id) DO UPDATE SET
  email = excluded.email,
  email_verified = excluded.email_verified,
  name = excluded.name,
  first_name = excluded.first_name,
  last_name = excluded.last_name,
  description = excluded.description,
  gender = excluded.gender,
  language = excluded.language,
  visibility = excluded.visibility,
  updated_at = excluded.updated_at;

INSERT INTO public.accounts (
  id, user_id, provider_id, account_id, password, created_at, updated_at
)
SELECT
  pg_temp.demo_id('account-' || n), pg_temp.demo_user(n), 'credential',
  pg_temp.demo_user(n)::text, :'password_hash', pg_temp.days_ago(n),
  pg_temp.days_ago(n)
FROM demo_people
ON CONFLICT (id) DO UPDATE SET
  password = excluded.password,
  updated_at = excluded.updated_at;

DELETE FROM public.user_interests
WHERE user_id IN (SELECT pg_temp.demo_user(n) FROM demo_people);
INSERT INTO public.user_interests (user_id, name)
SELECT pg_temp.demo_user(n), interest
FROM demo_people
CROSS JOIN unnest(
  ARRAY['Cantopop', 'Mandopop', 'Rock', 'Ballads', 'Jazz', 'Indie', 'Live shows']
) WITH ORDINALITY AS interest (interest, position)
WHERE n % 3 <> 0 AND (n + position) % 3 <> 0;

-- Blocks. demo1 blocks 2 members, and the others block each other.
INSERT INTO public.blocks (blocker_id, blocked_id, created_at)
SELECT pg_temp.demo_user(blocker), pg_temp.demo_user(blocked),
  pg_temp.days_ago(blocker)
FROM (VALUES (1, 29), (1, 30), (5, 6), (12, 13)) AS pair (blocker, blocked);

-- Follows. A ring, some in both directions, and demo1 has both sides.
INSERT INTO public.follows (follower_id, followed_id, created_at)
SELECT pg_temp.demo_user(a), pg_temp.demo_user(b),
  pg_temp.days_ago(pg_temp.demo_hash('follow-' || a || '-' || b) % 30,
    pg_temp.demo_hash('follow-hours-' || a || '-' || b) % 24)
FROM (
  SELECT n AS a, n % 30 + 1 AS b FROM demo_people
  UNION SELECT n % 30 + 1, n FROM demo_people WHERE n % 2 = 1
  UNION SELECT 1, n FROM demo_people WHERE n BETWEEN 2 AND 12
  UNION SELECT n, 1 FROM demo_people WHERE n BETWEEN 2 AND 20
) AS pair
WHERE a <> b
  AND NOT EXISTS (
    SELECT 1 FROM public.blocks
    WHERE (blocker_id = pg_temp.demo_user(a) AND blocked_id = pg_temp.demo_user(b))
      OR (blocker_id = pg_temp.demo_user(b) AND blocked_id = pg_temp.demo_user(a))
  );

-- Likes. Song s is liked by members 1 to 31 - s, so every count is different.
INSERT INTO public.likes (id, user_id, song_id, created_at)
SELECT pg_temp.demo_id('like-song-' || n || '-' || s), pg_temp.demo_user(n),
  song_id, pg_temp.days_ago((n * s) % 30, n)
FROM demo_people
JOIN demo_songs ON n <= 31 - s;

INSERT INTO public.likes (id, user_id, album_id, created_at)
SELECT pg_temp.demo_id('like-album-' || n || '-' || a), pg_temp.demo_user(n),
  album_id, pg_temp.days_ago((n + a) % 30, n)
FROM demo_people
CROSS JOIN demo_albums
WHERE (n + a) % 3 = 0 OR (n = 1 AND a <= 5);

INSERT INTO public.listens (id, user_id, song_id, created_at)
SELECT pg_temp.demo_id('listen-song-' || n || '-' || s), pg_temp.demo_user(n),
  song_id, pg_temp.days_ago((n * s) % 30, n)
FROM demo_people
JOIN demo_songs ON n <= 36 - s;

INSERT INTO public.listens (id, user_id, album_id, created_at)
SELECT pg_temp.demo_id('listen-album-' || n || '-' || a),
  pg_temp.demo_user(n), album_id, pg_temp.days_ago((n + a) % 30, n)
FROM demo_people
CROSS JOIN demo_albums
WHERE (n + a) % 2 = 0 OR n = 1;

-- Reviews. Song 1 has 16 public ones. Some texts are longer than 600 letters.
CREATE TEMP TABLE demo_reviews ON COMMIT DROP AS
SELECT n, s, NULL::integer AS a,
  CASE
    WHEN s = 1 AND n IN (7, 14) THEN 'followers'
    WHEN s = 1 AND n IN (10, 20) THEN 'only_me'
    WHEN s = 1 THEN 'public'
    ELSE (ARRAY['public', 'public', 'public', 'followers', 'only_me'])[(n + s) % 5 + 1]
  END AS visibility
FROM demo_people
CROSS JOIN demo_songs
WHERE n > 1 AND ((s = 1 AND n <= 20) OR (s BETWEEN 2 AND 12 AND (n + s) % 3 = 0))
UNION ALL
SELECT n, NULL, a, (ARRAY['public', 'public', 'followers'])[(n + a) % 3 + 1]
FROM demo_people
CROSS JOIN demo_albums
WHERE n > 1 AND a <= 4 AND (n + a) % 4 = 0
UNION ALL
VALUES
  (1, 1, NULL, 'public'), (1, 2, NULL, 'followers'),
  (1, 3, NULL, 'only_me'), (1, NULL, 1, 'public');

INSERT INTO public.reviews (
  id, user_id, song_id, album_id, rating, text, visibility, created_at,
  updated_at
)
SELECT
  pg_temp.demo_id('review-' || n || '-' || coalesce(s, 0) || '-' || coalesce(a, 0)),
  pg_temp.demo_user(n), song_id, album_id,
  (((n * 3 + coalesce(s, a + 40) * 5) % 9 + 2) / 2.0)::numeric(2,1),
  CASE
    WHEN n = 1 AND s = 1 OR (n + coalesce(s, a)) % 7 = 0 OR (s = 1 AND n % 5 = 0)
      THEN repeat(sentence || ' ', 28)
    ELSE sentence
  END,
  visibility,
  pg_temp.days_ago((n * 7 + coalesce(s, a) * 3) % 30, n),
  pg_temp.days_ago((n * 7 + coalesce(s, a) * 3) % 30, n)
FROM demo_reviews AS review
LEFT JOIN demo_songs USING (s)
LEFT JOIN demo_albums USING (a)
CROSS JOIN LATERAL (
  SELECT (ARRAY[
    'The melody stays in my head all day and the chorus is wonderful.',
    'Soft voice and warm lyrics, a good song for a late night walk.',
    '歌詞好有感覺，副歌很好聽，每次聽都想起舊時光。',
    'Not my favourite, but the arrangement is clever and clean.',
    '編曲很特別，唱得很用心，值得一聽再聽。',
    'A classic that I can play again and again without getting tired.'
  ])[(n + coalesce(s, a)) % 6 + 1] AS sentence
) AS text_choice;

-- Review likes, and the alerts they make. About 1 in 5 members like a review.
INSERT INTO public.review_likes (user_id, review_id, created_at)
SELECT pg_temp.demo_user(p.n), review.id,
  least(now(), review.created_at + make_interval(hours => pg_temp.demo_hash('rl-' || review.id || p.n) % 48))
FROM public.reviews AS review
CROSS JOIN demo_people AS p
WHERE review.user_id IN (SELECT pg_temp.demo_user(n) FROM demo_people)
  AND pg_temp.demo_user(p.n) <> review.user_id
  AND pg_temp.demo_hash('rl-' || review.id || p.n) % 5 = 0;

INSERT INTO public.notifications (
  id, user_id, actor_id, type, review_id, is_read, created_at
)
SELECT pg_temp.demo_id('notification-like-' || review_id || '-' || like_row.user_id),
  review.user_id, like_row.user_id, 'review_like', review.id,
  pg_temp.demo_hash('read-' || review.id || like_row.user_id) % 3 = 0,
  like_row.created_at
FROM public.review_likes AS like_row
JOIN public.reviews AS review ON review.id = like_row.review_id
WHERE review.user_id IN (SELECT pg_temp.demo_user(n) FROM demo_people)
  AND like_row.user_id IN (SELECT pg_temp.demo_user(n) FROM demo_people);

INSERT INTO public.notifications (
  id, user_id, actor_id, type, is_read, created_at
)
SELECT pg_temp.demo_id('notification-follow-' || follower_id || '-' || followed_id),
  followed_id, follower_id, 'follow',
  pg_temp.demo_hash('read-' || follower_id || followed_id) % 3 = 0, created_at
FROM public.follows
WHERE follower_id IN (SELECT pg_temp.demo_user(n) FROM demo_people)
  AND followed_id IN (SELECT pg_temp.demo_user(n) FROM demo_people);

-- Drafts. Some are missing the rating or the text.
INSERT INTO public.review_drafts (
  id, user_id, song_id, rating, text, visibility, created_at, updated_at
)
SELECT pg_temp.demo_id('draft-' || n), pg_temp.demo_user(n), song_id,
  CASE WHEN n % 8 = 0 THEN NULL ELSE 3.5 END,
  CASE WHEN n % 8 = 4 THEN NULL ELSE 'Still thinking about what to write.' END,
  (ARRAY['public', 'followers', 'only_me'])[n % 3 + 1],
  pg_temp.days_ago(n % 10), pg_temp.days_ago(n % 10)
FROM demo_people
JOIN demo_songs ON s = 40 + n % 10 + 1
WHERE n % 4 = 0 OR n = 1;

-- Playlists. Everyone has 3, and demo1 has an empty 4th.
CREATE TEMP TABLE demo_playlists ON COMMIT DROP AS
SELECT n, k,
  CASE
    WHEN n = 1 AND k = 3 THEN 30
    WHEN n = 1 AND k = 4 THEN 0
    ELSE (n * 5 + k * 3) % 12 + 3
  END AS song_count
FROM demo_people
CROSS JOIN generate_series(1, 4) AS k
WHERE k <= 3 OR n = 1;

INSERT INTO public.playlists (
  id, user_id, name, description, visibility, created_at, updated_at
)
SELECT pg_temp.demo_id('playlist-' || n || '-' || k), pg_temp.demo_user(n),
  CASE WHEN p.is_chinese THEN '心情歌單 ' ELSE 'Demo mix ' END || n || '.' || k,
  CASE WHEN k = 1 THEN 'Songs I play on repeat.' END,
  (ARRAY['public', 'followers', 'only_me'])[(n + k) % 3 + 1],
  pg_temp.days_ago((n * k) % 30), pg_temp.days_ago((n * k) % 30)
FROM demo_playlists
JOIN demo_people AS p USING (n);

INSERT INTO public.playlist_songs (playlist_id, song_id, position, created_at)
SELECT pg_temp.demo_id('playlist-' || n || '-' || k), song.song_id, position,
  pg_temp.days_ago((n * k) % 30)
FROM demo_playlists
CROSS JOIN LATERAL generate_series(1, song_count) AS position
JOIN demo_songs AS song ON song.s = (n + k + position) % 60 + 1;

-- Saves. Members save public playlists of others, and demo1 is saved too.
INSERT INTO public.playlist_saves (user_id, playlist_id, created_at)
SELECT pg_temp.demo_user(saver.n), playlist.id, pg_temp.days_ago((saver.n + owner.n) % 30)
FROM demo_people AS saver
CROSS JOIN demo_playlists AS owner
JOIN public.playlists AS playlist
  ON playlist.id = pg_temp.demo_id('playlist-' || owner.n || '-' || owner.k)
WHERE saver.n <> owner.n
  AND playlist.visibility = 'public'
  AND ((saver.n + owner.n + owner.k) % 6 = 0 OR (owner.n = 1 AND saver.n BETWEEN 2 AND 6))
ON CONFLICT DO NOTHING;

COMMIT;
