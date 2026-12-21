import { sql, type SQL } from "drizzle-orm"

import { albumArtistNames } from "@workspace/shared/db/albums"
import type { Db } from "@workspace/shared/db/client"
import type { MarkKind } from "@workspace/shared/db/marks"
import { artistNames, likeCount } from "@workspace/shared/db/songs"
import {
  MARKS_PAGE_SIZE,
  type MarkListQuery,
} from "@workspace/shared/schemas/marks"
import type { MarksResponse, MediaItem } from "@workspace/shared/types"

// "Newest" and "Oldest" use the date of the mark, not the release date.
const ORDERS: Record<MarkListQuery["sort"], SQL> = {
  popularity: sql`likes desc, "releaseDate" desc, type, id desc`,
  newest: sql`"markedAt" desc, type, id desc`,
  oldest: sql`"markedAt" asc, type, id asc`,
}

// The songs and albums the user liked or marked as listened.
export async function getMarkList(
  db: Db,
  kind: MarkKind,
  userId: string,
  { type, sort, page }: MarkListQuery,
  pageSize: number = MARKS_PAGE_SIZE
): Promise<MarksResponse> {
  const table = sql`public.${sql.identifier(kind)}`
  const songRows = sql`
    select 'song' as type, curated.songs.id, curated.songs.song_name as title,
      ${artistNames} as artist, curated.songs.image_url as "imageUrl",
      curated.songs.release_date as "releaseDate", m.created_at as "markedAt",
      ${likeCount} as likes
    from ${table} m
    join curated.songs on curated.songs.id = m.song_id
    where m.user_id = ${userId}`
  const albumRows = sql`
    select 'album' as type, al.id, al.album_name as title,
      ${albumArtistNames} as artist, al.image_url as "imageUrl",
      al.release_date as "releaseDate", m.created_at as "markedAt",
      (select count(*) from public.likes l where l.album_id = al.id) as likes
    from ${table} m
    join curated.albums al on al.id = m.album_id
    where m.user_id = ${userId}`
  const rows =
    type === "songs"
      ? songRows
      : type === "albums"
        ? albumRows
        : sql`${songRows} union all ${albumRows}`

  const result = await db.execute<MediaItem>(sql`
    select type, id, title, artist, "imageUrl"
    from (${rows}) items
    order by ${ORDERS[sort]}
    limit ${pageSize + 1} offset ${(page - 1) * pageSize}
  `)
  return {
    items: result.rows.slice(0, pageSize),
    hasMore: result.rows.length > pageSize,
  }
}
