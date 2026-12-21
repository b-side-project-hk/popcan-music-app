import { sql, type SQL } from "drizzle-orm"

import type { Db } from "@workspace/shared/db/client"
import { hasMark } from "@workspace/shared/db/marks"
import { artistNames } from "@workspace/shared/db/songs"
import { isVisible } from "@workspace/shared/db/visibility"
import {
  PLAYLISTS_PAGE_SIZE,
  type MyPlaylistsQuery,
  type PlaylistsQuery,
} from "@workspace/shared/schemas/playlists"
import type {
  MyPlaylist,
  PlaylistDetail,
  PlaylistsResponse,
} from "@workspace/shared/types"

// The queries here call public.playlists "p".
const saveCount = sql`(select count(*) from public.playlist_saves s where s.playlist_id = p.id)`

// The ID settles ties, so pages never repeat a playlist.
const ORDERS: Record<PlaylistsQuery["sort"], SQL> = {
  popularity: sql`${saveCount} desc, p.created_at desc, p.id`,
  newest: sql`p.created_at desc, p.id`,
  oldest: sql`p.created_at asc, p.id`,
}

function savedBy(userId: string): SQL {
  return sql`exists (
    select 1 from public.playlist_saves mine
    where mine.playlist_id = p.id and mine.user_id = ${userId}
  )`
}

function isSaved(viewerId: string | undefined): SQL {
  return sql`${viewerId ? savedBy(viewerId) : sql`false`} as "isSaved"`
}

// The columns every playlist response has. "songExtra" adds keys to each song.
function summary(songExtra: SQL = sql``): SQL {
  return sql`p.id, p.name,
    json_build_object('id', u.id, 'name', u.name) as "user",
    (select count(*)::int from public.playlist_songs ps
      where ps.playlist_id = p.id) as "songCount",
    coalesce((
      select json_agg(json_build_object(
        'id', curated.songs.id, 'title', curated.songs.song_name,
        'artist', ${artistNames}, 'imageUrl', curated.songs.image_url
        ${songExtra}
      ) order by ps.position)
      from public.playlist_songs ps
      join curated.songs on curated.songs.id = ps.song_id
      where ps.playlist_id = p.id
    ), '[]') as songs`
}

const fromPlaylists = sql`from public.playlists p
  join public.users u on u.id = p.user_id`

// Public playlists of other people.
export async function getPlaylists(
  db: Db,
  { from, sort, page }: PlaylistsQuery,
  viewerId?: string
): Promise<PlaylistsResponse> {
  const filters = [sql`p.visibility = 'public'`]
  if (viewerId) filters.push(sql`p.user_id <> ${viewerId}`)
  if (from === "following") {
    filters.push(sql`exists (
      select 1 from public.follows f
      where f.follower_id = ${viewerId} and f.followed_id = p.user_id
    )`)
  }

  const result = await db.execute<PlaylistsResponse["playlists"][number]>(sql`
    select ${summary()}, ${isSaved(viewerId)}
    ${fromPlaylists}
    where ${sql.join(filters, sql` and `)}
    order by ${ORDERS[sort]}
    limit ${PLAYLISTS_PAGE_SIZE + 1} offset ${(page - 1) * PLAYLISTS_PAGE_SIZE}
  `)
  return {
    playlists: result.rows.slice(0, PLAYLISTS_PAGE_SIZE),
    hasMore: result.rows.length > PLAYLISTS_PAGE_SIZE,
  }
}

// The playlists the user made, or saved and may still see.
export async function getMyPlaylists(
  db: Db,
  userId: string,
  { type, sort, songIds }: MyPlaylistsQuery
): Promise<MyPlaylist[]> {
  const ofType =
    type === "created"
      ? sql`p.user_id = ${userId}`
      : sql`${savedBy(userId)}
          and ${isVisible(sql`p.user_id`, sql`p.visibility`, userId)}`
  const hasSongs = songIds
    ? sql`(select count(*) from public.playlist_songs ps
        where ps.playlist_id = p.id
          and ps.song_id in ${songIds}) = ${songIds.length}`
    : sql`false`

  const result = await db.execute<MyPlaylist>(sql`
    select ${summary()}, ${hasSongs} as "hasSongs"
    ${fromPlaylists}
    where ${ofType}
    order by ${ORDERS[sort]}
  `)
  return result.rows
}

// Returns null when there is no such playlist, or the viewer may not see it.
export async function getPlaylist(
  db: Db,
  playlistId: string,
  viewerId?: string
): Promise<PlaylistDetail | null> {
  const isLiked = hasMark("likes", "song_id", viewerId, sql`curated.songs.id`)
  const result = await db.execute<PlaylistDetail>(sql`
    select ${summary(sql`, 'isLiked', ${isLiked}`)},
      p.description, p.visibility, ${isSaved(viewerId)}
    ${fromPlaylists}
    where p.id = ${playlistId}
      and ${isVisible(sql`p.user_id`, sql`p.visibility`, viewerId)}
  `)
  return result.rows[0] ?? null
}
