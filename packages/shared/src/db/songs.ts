import {
  and,
  asc,
  desc,
  eq,
  gte,
  ilike,
  lt,
  ne,
  sql,
  type SQL,
} from "drizzle-orm"

import {
  SONGS_PAGE_SIZE,
  type SongsQuery,
} from "@workspace/shared/schemas/songs"
import type { Credit, Song, SongsResponse } from "@workspace/shared/types"
import type { Db } from "@workspace/shared/db/client"
import { hasMark } from "@workspace/shared/db/marks"
import { getMyDraft } from "@workspace/shared/db/drafts"
import { getMyReview } from "@workspace/shared/db/reviews"
import { reviews, songs } from "@workspace/shared/db/schema"

const NEW_DAYS = 7

// Drizzle drops table names in single-table queries, so these subqueries
// use aliases and write the outer song as curated.songs.id.
// Singers come first, then featured artists.
export const artistNames = sql<string>`coalesce((
  select string_agg(a.name, ', ' order by (r.role_name = 'featuring'), sar.work_group_index, a.id)
  from curated.songs_artists_roles sar
  join curated.artists a on a.id = sar.artist_id
  join curated.roles r on r.id = sar.role_id
  where sar.song_id = curated.songs.id
    and r.role_name in ('singer', 'featuring')
), '')`

// The liked and listened columns of a song list or page.
export function songMarks(userId: string | undefined) {
  return {
    isLiked: hasMark("likes", "song_id", userId, sql`curated.songs.id`),
    isListened: hasMark("listens", "song_id", userId, sql`curated.songs.id`),
  }
}

export const likeCount = sql<number>`(select count(*) from public.likes l where l.song_id = curated.songs.id)`

export function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, "\\$&")
}

// Matches any spelling of the artist joined as `a`.
export function matchArtist(pattern: string): SQL {
  return sql`(a.name ilike ${pattern} or a.chinese_name ilike ${pattern}
    or a.english_name ilike ${pattern} or exists (
    select 1 from curated.artist_aliases spelling
    where spelling.artist_id = a.id and spelling.name ilike ${pattern}
  ))`
}

// Matches the song title or any artist name.
export function matchSong(pattern: string): SQL {
  return sql`(${ilike(songs.songName, pattern)} or exists (
    select 1 from curated.songs_artists_roles sar
    join curated.artists a on a.id = sar.artist_id
    where sar.song_id = curated.songs.id
      and ${matchArtist(pattern)}
  ))`
}

function getFilters(query: SongsQuery): (SQL | undefined)[] {
  const filters: (SQL | undefined)[] = []

  if (query.year) {
    filters.push(
      gte(songs.releaseDate, `${query.year}-01-01`),
      lt(songs.releaseDate, `${query.year + 1}-01-01`)
    )
  }
  if (query.new) {
    filters.push(
      sql`${songs.publishTime} >= now() - make_interval(days => ${NEW_DAYS})`
    )
  }
  if (query.q) {
    filters.push(matchSong(`%${escapeLike(query.q)}%`))
  }
  return filters
}

function getOrder(sort: SongsQuery["sort"]): SQL[] {
  if (sort === "newest") return [desc(songs.releaseDate), desc(songs.id)]
  if (sort === "oldest") return [asc(songs.releaseDate), asc(songs.id)]
  return [desc(likeCount), desc(songs.releaseDate), desc(songs.id)]
}

export async function getSongs(
  db: Db,
  query: SongsQuery,
  userId?: string
): Promise<SongsResponse> {
  const rows = await db
    .select({
      id: songs.id,
      title: songs.songName,
      artist: artistNames,
      imageUrl: songs.imageUrl,
      releaseDate: songs.releaseDate,
      ...songMarks(userId),
    })
    .from(songs)
    .where(and(...getFilters(query)))
    .orderBy(...getOrder(query.sort))
    .limit(SONGS_PAGE_SIZE + 1)
    .offset((query.page - 1) * SONGS_PAGE_SIZE)

  return {
    songs: rows.slice(0, SONGS_PAGE_SIZE),
    hasMore: rows.length > SONGS_PAGE_SIZE,
  }
}

const CREDIT_ROLES = ["Composer", "Arranger", "Lyricist", "Producer"] as const

function getCreditRole(roleName: string): string | undefined {
  const name = roleName === "rap_lyricist" ? "lyricist" : roleName
  return CREDIT_ROLES.find((role) => role.toLowerCase() === name)
}

export async function getSong(
  db: Db,
  id: number,
  userId?: string
): Promise<Song | null> {
  const [song] = await db
    .select({
      id: songs.id,
      title: songs.songName,
      imageUrl: songs.imageUrl,
      releaseDate: songs.releaseDate,
      spotifyUrl: songs.spotifyUrl,
      appleMusicUrl: songs.appleMusicUrl,
      ...songMarks(userId),
    })
    .from(songs)
    .where(eq(songs.id, id))
  if (!song) return null

  const people = await db.execute<{
    artistId: number
    name: string
    imageUrl: string | null
    roleName: string
  }>(sql`
    select a.id as "artistId", a.name, a.image_url as "imageUrl", r.role_name as "roleName"
    from curated.songs_artists_roles sar
    join curated.artists a on a.id = sar.artist_id
    join curated.roles r on r.id = sar.role_id
    where sar.song_id = ${id}
    order by sar.work_group_index, a.id
  `)

  const artistRows = people.rows
    .filter((row) => row.roleName === "singer" || row.roleName === "featuring")
    .sort(
      (a, b) =>
        Number(a.roleName === "featuring") - Number(b.roleName === "featuring")
    )
  const artistList = artistRows
    .filter(
      (row, index) =>
        artistRows.findIndex((r) => r.artistId === row.artistId) === index
    )
    .map((row) => ({ id: row.artistId, name: row.name }))

  const credits: Credit[] = []
  for (const role of CREDIT_ROLES) {
    for (const row of people.rows) {
      if (getCreditRole(row.roleName) !== role) continue
      const credit = credits.find((c) => c.artistId === row.artistId)
      if (!credit) {
        credits.push({
          artistId: row.artistId,
          name: row.name,
          imageUrl: row.imageUrl,
          roles: [role],
        })
      } else if (!credit.roles.includes(role)) {
        credit.roles.push(role)
      }
    }
  }

  const [stats] = await db
    .select({
      average: sql<string | null>`avg(${reviews.rating})`,
      count: sql<number>`count(*)::int`,
    })
    .from(reviews)
    .where(and(eq(reviews.songId, id), ne(reviews.visibility, "only_me")))

  return {
    ...song,
    artists: artistList,
    rating:
      stats && stats.count > 0
        ? Number(Number(stats.average).toFixed(1))
        : null,
    ratingCount: stats?.count ?? 0,
    credits,
    myReview: await getMyReview(db, userId, { songId: id }),
    myDraft: await getMyDraft(db, userId, { songId: id }),
  }
}
