import { eq, sql, type SQL } from "drizzle-orm"

import type { Db } from "@workspace/shared/db/client"
import {
  albums,
  artists,
  recentSearches,
  songs,
} from "@workspace/shared/db/schema"
import type { RecentSearchTarget } from "@workspace/shared/schemas/recent-searches"
import type { RecentSearch } from "@workspace/shared/types"

const RECENT_SEARCHES_LIMIT = 8

// Public, the user's own, or followers only and the user follows the owner.
function canSeePlaylist(userId: string): SQL {
  return sql`(p.visibility = 'public' or p.user_id = ${userId} or (
    p.visibility = 'followers' and exists (
      select 1 from public.follows f
      where f.follower_id = ${userId} and f.followed_id = p.user_id
    )
  ))`
}

export async function getRecentSearches(
  db: Db,
  userId: string
): Promise<RecentSearch[]> {
  const result = await db.execute<RecentSearch>(sql`
    select
      case
        when r.song_id is not null then 'song'
        when r.album_id is not null then 'album'
        when r.artist_id is not null then 'artist'
        else 'playlist'
      end as type,
      coalesce(to_jsonb(s.id), to_jsonb(al.id), to_jsonb(a.id), to_jsonb(p.id)) as id,
      coalesce(s.song_name, al.album_name, a.name, p.name) as title,
      coalesce(s.image_url, al.image_url, a.image_url) as "imageUrl"
    from public.recent_searches r
    left join curated.songs s on s.id = r.song_id
    left join curated.albums al on al.id = r.album_id
    left join curated.artists a on a.id = r.artist_id
    left join public.playlists p
      on p.id = r.playlist_id and ${canSeePlaylist(userId)}
    where r.user_id = ${userId}
      and (r.playlist_id is null or p.id is not null)
    order by r.searched_at desc, r.id
    limit ${RECENT_SEARCHES_LIMIT}
  `)
  return result.rows
}

async function hasTarget(
  db: Db,
  userId: string,
  target: RecentSearchTarget
): Promise<boolean> {
  if ("playlistId" in target) {
    const result = await db.execute(sql`
      select 1 from public.playlists p
      where p.id = ${target.playlistId} and ${canSeePlaylist(userId)}
    `)
    return result.rows.length > 0
  }
  const [table, id] =
    "songId" in target
      ? [songs, target.songId]
      : "albumId" in target
        ? [albums, target.albumId]
        : [artists, target.artistId]
  const rows = await db
    .select({ id: table.id })
    .from(table)
    .where(eq(table.id, id))
  return rows.length > 0
}

// Returns false when there is nothing the user can open.
export async function saveRecentSearch(
  db: Db,
  userId: string,
  target: RecentSearchTarget
): Promise<boolean> {
  if (!(await hasTarget(db, userId, target))) return false

  const column =
    "songId" in target
      ? recentSearches.songId
      : "albumId" in target
        ? recentSearches.albumId
        : "artistId" in target
          ? recentSearches.artistId
          : recentSearches.playlistId
  await db
    .insert(recentSearches)
    .values({ userId, ...target })
    .onConflictDoUpdate({
      target: [recentSearches.userId, column],
      set: { searchedAt: sql`now()` },
    })
  return true
}
