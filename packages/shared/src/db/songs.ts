import { and, asc, desc, gte, ilike, lt, or, sql, type SQL } from "drizzle-orm"

import {
  SONGS_PAGE_SIZE,
  type SongsQuery,
} from "@workspace/shared/schemas/songs"
import type { SongsResponse } from "@workspace/shared/types"
import type { Db } from "@workspace/shared/db/client"
import { songs } from "@workspace/shared/db/schema"

const NEW_DAYS = 7

// Drizzle drops table names in single-table queries, so these subqueries
// use aliases and write the outer song as curated.songs.id.
// Singers come first, then featured artists.
const artistNames = sql<string>`coalesce((
  select string_agg(a.name, ', ' order by (r.role_name = 'featuring'), sar.work_group_index, a.id)
  from curated.songs_artists_roles sar
  join curated.artists a on a.id = sar.artist_id
  join curated.roles r on r.id = sar.role_id
  where sar.song_id = curated.songs.id
    and r.role_name in ('singer', 'featuring')
), '')`

const likeCount = sql<number>`(select count(*) from public.likes l where l.song_id = curated.songs.id)`

function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, "\\$&")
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
    const pattern = `%${escapeLike(query.q)}%`
    filters.push(
      or(
        ilike(songs.songName, pattern),
        sql`exists (
          select 1 from curated.songs_artists_roles sar
          join curated.artists a on a.id = sar.artist_id
          where sar.song_id = curated.songs.id
            and a.name ilike ${pattern}
        )`
      )
    )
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
  query: SongsQuery
): Promise<SongsResponse> {
  const rows = await db
    .select({
      id: songs.id,
      title: songs.songName,
      artist: artistNames,
      imageUrl: songs.imageUrl,
      releaseDate: songs.releaseDate,
    })
    .from(songs)
    .where(and(...getFilters(query)))
    .orderBy(...getOrder(query.sort))
    .limit(SONGS_PAGE_SIZE + 1)
    .offset((query.page - 1) * SONGS_PAGE_SIZE)

  return {
    songs: rows
      .slice(0, SONGS_PAGE_SIZE)
      .map((row) => ({ ...row, isLiked: false, isListened: false })),
    hasMore: rows.length > SONGS_PAGE_SIZE,
  }
}
