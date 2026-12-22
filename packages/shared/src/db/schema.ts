import { sql, type SQL } from "drizzle-orm"
import {
  bigint,
  boolean,
  check,
  date,
  integer,
  numeric,
  pgSchema,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
  type AnyPgColumn,
  type PgColumn,
} from "drizzle-orm/pg-core"

export const VISIBILITIES = ["public", "followers", "only_me"] as const
export const GENDERS = [
  "female",
  "male",
  "custom",
  "prefer_not_to_say",
] as const
export const LANGUAGES = ["en", "zh-Hant"] as const
export const NOTIFICATION_TYPES = ["follow", "review_like"] as const

export const curated = pgSchema("curated")
export const raw = pgSchema("raw")

function oneOf(column: PgColumn, values: readonly string[]): SQL {
  const list = values.map((value) => `'${value}'`).join(", ")
  return sql`${column} in (${sql.raw(list)})`
}

function onlyOneSongOrAlbum(songId: PgColumn, albumId: PgColumn): SQL {
  return sql`num_nonnulls(${songId}, ${albumId}) = 1`
}

function id() {
  return uuid("id").primaryKey().defaultRandom()
}

function userId() {
  return uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" })
}

function createdAt() {
  return timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}

function updatedAt() {
  return timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
}

function timestamptz(name: string) {
  return timestamp(name, { withTimezone: true })
}

function visibility() {
  return text("visibility", { enum: VISIBILITIES }).notNull().default("public")
}

function songId() {
  return integer("song_id").references((): AnyPgColumn => songs.id)
}

function albumId() {
  return integer("album_id").references((): AnyPgColumn => albums.id)
}

// public: accounts and community

export const users = pgTable(
  "users",
  {
    id: id(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").notNull().default(false),
    name: text("name").notNull(),
    firstName: text("first_name"),
    lastName: text("last_name"),
    imageUrl: text("image_url"),
    description: text("description"),
    gender: text("gender", { enum: GENDERS })
      .notNull()
      .default("prefer_not_to_say"),
    customGender: text("custom_gender"),
    dateOfBirth: date("date_of_birth"),
    language: text("language", { enum: LANGUAGES }).notNull().default("en"),
    visibility: visibility(),
    notificationsEnabled: boolean("notifications_enabled")
      .notNull()
      .default(true),
    termsAcceptedAt: timestamptz("terms_accepted_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("users_gender_check", oneOf(t.gender, GENDERS)),
    check("users_language_check", oneOf(t.language, LANGUAGES)),
    check("users_visibility_check", oneOf(t.visibility, VISIBILITIES)),
  ]
)

export const sessions = pgTable("sessions", {
  id: id(),
  userId: userId(),
  token: text("token").notNull().unique(),
  expiresAt: timestamptz("expires_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
})

export const accounts = pgTable("accounts", {
  id: id(),
  userId: userId(),
  providerId: text("provider_id").notNull(),
  accountId: text("account_id").notNull(),
  password: text("password"),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamptz("access_token_expires_at"),
  refreshTokenExpiresAt: timestamptz("refresh_token_expires_at"),
  scope: text("scope"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
})

export const verifications = pgTable("verifications", {
  id: id(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamptz("expires_at").notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
})

export const rateLimits = pgTable("rate_limits", {
  id: id(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
})

export const userInterests = pgTable(
  "user_interests",
  {
    userId: userId(),
    name: text("name").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.name] })]
)

export const follows = pgTable(
  "follows",
  {
    followerId: uuid("follower_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    followedId: uuid("followed_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ columns: [t.followerId, t.followedId] }),
    check("follows_not_self_check", sql`${t.followerId} <> ${t.followedId}`),
  ]
)

export const blocks = pgTable(
  "blocks",
  {
    blockerId: uuid("blocker_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    blockedId: uuid("blocked_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ columns: [t.blockerId, t.blockedId] }),
    check("blocks_not_self_check", sql`${t.blockerId} <> ${t.blockedId}`),
  ]
)

export const likes = pgTable(
  "likes",
  {
    id: id(),
    userId: userId(),
    songId: songId(),
    albumId: albumId(),
    createdAt: createdAt(),
  },
  (t) => [
    check("likes_song_or_album_check", onlyOneSongOrAlbum(t.songId, t.albumId)),
    unique("likes_user_song_unique").on(t.userId, t.songId),
    unique("likes_user_album_unique").on(t.userId, t.albumId),
  ]
)

export const listens = pgTable(
  "listens",
  {
    id: id(),
    userId: userId(),
    songId: songId(),
    albumId: albumId(),
    createdAt: createdAt(),
  },
  (t) => [
    check(
      "listens_song_or_album_check",
      onlyOneSongOrAlbum(t.songId, t.albumId)
    ),
    unique("listens_user_song_unique").on(t.userId, t.songId),
    unique("listens_user_album_unique").on(t.userId, t.albumId),
  ]
)

export const reviews = pgTable(
  "reviews",
  {
    id: id(),
    userId: userId(),
    songId: songId(),
    albumId: albumId(),
    rating: numeric("rating", { precision: 2, scale: 1 }).notNull(),
    text: text("text").notNull(),
    visibility: visibility(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check(
      "reviews_song_or_album_check",
      onlyOneSongOrAlbum(t.songId, t.albumId)
    ),
    check(
      "reviews_rating_check",
      sql`${t.rating} between 1 and 5 and mod(${t.rating} * 2, 1) = 0`
    ),
    check("reviews_visibility_check", oneOf(t.visibility, VISIBILITIES)),
    unique("reviews_user_song_unique").on(t.userId, t.songId),
    unique("reviews_user_album_unique").on(t.userId, t.albumId),
  ]
)

export const reviewDrafts = pgTable(
  "review_drafts",
  {
    id: id(),
    userId: userId(),
    songId: songId(),
    albumId: albumId(),
    rating: numeric("rating", { precision: 2, scale: 1 }),
    text: text("text"),
    visibility: visibility(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check(
      "review_drafts_song_or_album_check",
      onlyOneSongOrAlbum(t.songId, t.albumId)
    ),
    check(
      "review_drafts_rating_check",
      sql`${t.rating} between 1 and 5 and mod(${t.rating} * 2, 1) = 0`
    ),
    check("review_drafts_visibility_check", oneOf(t.visibility, VISIBILITIES)),
    unique("review_drafts_user_song_unique").on(t.userId, t.songId),
    unique("review_drafts_user_album_unique").on(t.userId, t.albumId),
  ]
)

export const reviewLikes = pgTable(
  "review_likes",
  {
    userId: userId(),
    reviewId: uuid("review_id")
      .notNull()
      .references(() => reviews.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.reviewId] })]
)

export const playlists = pgTable(
  "playlists",
  {
    id: id(),
    userId: userId(),
    name: text("name").notNull(),
    description: text("description"),
    visibility: visibility(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("playlists_visibility_check", oneOf(t.visibility, VISIBILITIES)),
  ]
)

export const playlistSongs = pgTable(
  "playlist_songs",
  {
    playlistId: uuid("playlist_id")
      .notNull()
      .references(() => playlists.id, { onDelete: "cascade" }),
    songId: integer("song_id")
      .notNull()
      .references(() => songs.id),
    position: integer("position").notNull(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.playlistId, t.songId] })]
)

export const playlistSaves = pgTable(
  "playlist_saves",
  {
    userId: userId(),
    playlistId: uuid("playlist_id")
      .notNull()
      .references(() => playlists.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.playlistId] })]
)

export const notifications = pgTable(
  "notifications",
  {
    id: id(),
    userId: userId(),
    actorId: uuid("actor_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type", { enum: NOTIFICATION_TYPES }).notNull(),
    reviewId: uuid("review_id").references(() => reviews.id, {
      onDelete: "cascade",
    }),
    isRead: boolean("is_read").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [check("notifications_type_check", oneOf(t.type, NOTIFICATION_TYPES))]
)

export const recentSearches = pgTable(
  "recent_searches",
  {
    id: id(),
    userId: userId(),
    songId: songId(),
    albumId: albumId(),
    artistId: integer("artist_id").references((): AnyPgColumn => artists.id),
    playlistId: uuid("playlist_id").references(() => playlists.id, {
      onDelete: "cascade",
    }),
    searchedAt: timestamptz("searched_at").notNull().defaultNow(),
  },
  (t) => [
    check(
      "recent_searches_one_target_check",
      sql`num_nonnulls(${t.songId}, ${t.albumId}, ${t.artistId}, ${t.playlistId}) = 1`
    ),
    unique("recent_searches_user_song_unique").on(t.userId, t.songId),
    unique("recent_searches_user_album_unique").on(t.userId, t.albumId),
    unique("recent_searches_user_artist_unique").on(t.userId, t.artistId),
    unique("recent_searches_user_playlist_unique").on(t.userId, t.playlistId),
  ]
)

// Data pipeline. batch_id is not a foreign key: see docs/adr/0004.

function serialId() {
  return integer("id").primaryKey().generatedByDefaultAsIdentity()
}

function ingestedAt() {
  return timestamptz("ingested_at").notNull().defaultNow()
}

function batchId() {
  return integer("batch_id")
}

export const etlRuns = pgTable("etl_runs", {
  batchId: integer("batch_id").primaryKey().generatedByDefaultAsIdentity(),
  stage: text("stage").notNull(),
  status: text("status").notNull(),
  finishedAt: timestamptz("finished_at"),
})

// curated: clean data shown in the app

export const songs = curated.table("songs", {
  id: serialId(),
  songName: text("song_name").notNull(),
  releaseDate: date("release_date").notNull(),
  publishTime: timestamptz("publish_time"),
  descriptionText: text("description_text"),
  lyric: text("lyric"),
  imageUrl: text("image_url"),
  youtubeId: text("youtube_id"),
  spotifyUrl: text("spotify_url"),
  appleMusicUrl: text("apple_music_url"),
  articleId903: integer("article_id_903").unique(),
  songId903: integer("song_id_903").unique(),
  ingestedAt: ingestedAt(),
  batchId: batchId(),
})

export const albums = curated.table("albums", {
  id: serialId(),
  albumName: text("album_name").notNull(),
  releaseDate: date("release_date").notNull(),
  imageUrl: text("image_url"),
  spotifyUrl: text("spotify_url"),
  appleMusicUrl: text("apple_music_url"),
  ingestedAt: ingestedAt(),
  batchId: batchId(),
})

export const albumsSongs = curated.table(
  "albums_songs",
  {
    albumId: integer("album_id")
      .notNull()
      .references(() => albums.id),
    songId: integer("song_id")
      .notNull()
      .references(() => songs.id),
    trackNumber: integer("track_number").notNull(),
  },
  (t) => [primaryKey({ columns: [t.albumId, t.songId] })]
)

export const albumsArtists = curated.table(
  "albums_artists",
  {
    albumId: integer("album_id")
      .notNull()
      .references(() => albums.id),
    artistId: integer("artist_id")
      .notNull()
      .references(() => artists.id),
    position: integer("position").notNull(),
  },
  (t) => [primaryKey({ columns: [t.albumId, t.artistId] })]
)

export const artists = curated.table("artists", {
  id: serialId(),
  name: text("name").notNull().unique(),
  chineseName: text("chinese_name"),
  englishName: text("english_name"),
  description: text("description"),
  imageUrl: text("image_url"),
  spotifyUrl: text("spotify_url"),
  appleMusicUrl: text("apple_music_url"),
})

// Every spelling of an artist name, as my903 writes it.
export const artistAliases = curated.table("artist_aliases", {
  name: text("name").primaryKey(),
  artistId: integer("artist_id")
    .notNull()
    .references(() => artists.id),
})

export const roles = curated.table("roles", {
  id: serialId(),
  roleName: text("role_name").notNull().unique(),
})

export const songsArtistsRoles = curated.table(
  "songs_artists_roles",
  {
    id: serialId(),
    songId: integer("song_id")
      .notNull()
      .references(() => songs.id),
    artistId: integer("artist_id")
      .notNull()
      .references(() => artists.id),
    roleId: integer("role_id")
      .notNull()
      .references(() => roles.id),
    workGroupIndex: integer("work_group_index"),
  },
  (t) => [
    unique("songs_artists_roles_song_artist_role_unique").on(
      t.songId,
      t.artistId,
      t.roleId
    ),
  ]
)

export const chineseChartIssues = curated.table("chinese_chart_issues", {
  id: serialId(),
  articleId: integer("article_id").unique(),
  chartWeekId903: integer("chart_week_id_903").unique(),
  year: integer("year"),
  week: integer("week"),
  title: text("title").notNull(),
  publishTime: timestamptz("publish_time"),
  lastUpdateDatetime: timestamptz("last_update_datetime"),
  ingestedAt: ingestedAt(),
  batchId: batchId(),
})

// song_id_903 is not a foreign key: see docs/adr/0004.
export const chineseChartItems = curated.table("chinese_chart_items", {
  id: serialId(),
  issueId: integer("issue_id")
    .notNull()
    .references(() => chineseChartIssues.id),
  rank: integer("rank").notNull(),
  lastWeekRank: integer("last_week_rank"),
  songId903: integer("song_id_903"),
  audioUrl: text("audio_url"),
  ingestedAt: ingestedAt(),
  batchId: batchId(),
})

// raw: data as it comes from my903

export const rawSongs = raw.table("songs", {
  id: serialId(),
  songName: text("song_name"),
  publishTime: timestamptz("publish_time"),
  singer: text("singer").array(),
  composer: text("composer").array(),
  arranger: text("arranger").array(),
  lyricist: text("lyricist").array(),
  producer: text("producer").array(),
  descriptionText: text("description_text"),
  lyric: text("lyric"),
  imageUrl: text("image_url"),
  youtubeId: text("youtube_id"),
  articleId903: integer("article_id_903").unique(),
  songId903: integer("song_id_903").unique(),
  ingestedAt: ingestedAt(),
  batchId: batchId(),
})

export const rawChineseChartIssues = raw.table("chinese_chart_issues", {
  id: serialId(),
  articleId: integer("article_id").unique(),
  chartWeekId903: integer("chart_week_id_903").unique(),
  title: text("title").notNull(),
  publishTime: timestamptz("publish_time"),
  lastUpdateDatetime: timestamptz("last_update_datetime"),
  ingestedAt: ingestedAt(),
  batchId: batchId(),
})

export const rawChineseChartItems = raw.table("chinese_chart_items", {
  id: serialId(),
  issueId: integer("issue_id")
    .notNull()
    .references(() => rawChineseChartIssues.id),
  rank: integer("rank").notNull(),
  lastWeekRank: integer("last_week_rank"),
  songId903: integer("song_id_903"),
  songName: text("song_name"),
  audioUrl: text("audio_url"),
  ingestedAt: ingestedAt(),
  batchId: batchId(),
})
