import { sql, type SQL } from "drizzle-orm"

import type { Db } from "@workspace/shared/db/client"
import {
  joinMedia,
  likeCount,
  likedBy,
  media,
} from "@workspace/shared/db/review-list"
import { isVisible } from "@workspace/shared/db/visibility"
import { FEED_PAGE_SIZE } from "@workspace/shared/schemas/feed"
import type {
  FeedItem,
  FeedResponse,
  MediaItem,
  SearchPlaylist,
  UserRef,
} from "@workspace/shared/types"

type FeedRow = {
  type: FeedItem["type"]
  user: UserRef
  createdAt: string
  media: MediaItem
  review: Extract<FeedItem, { type: "review" }>["review"]
  followed: UserRef
  playlist: SearchPlaylist
  total: number
}

// JavaScript only keeps milliseconds, so times are compared that way.
function toMillis(column: SQL): SQL {
  return sql`date_trunc('milliseconds', ${column})`
}

// Everything the followed people did that the viewer may see. "id" is the
// review ID, so the review queries can be reused.
function events(viewerId: string): SQL {
  const notBlocked = (memberId: SQL) => sql`not exists (
    select 1 from public.blocks b
    where (b.blocker_id = ${viewerId} and b.blocked_id = ${memberId})
      or (b.blocker_id = ${memberId} and b.blocked_id = ${viewerId})
  )`
  const followedByViewer = (memberId: SQL) => sql`exists (
    select 1 from public.follows mine
    where mine.follower_id = ${viewerId} and mine.followed_id = ${memberId}
  ) and ${notBlocked(memberId)}`
  const canSeeProfile = isVisible(sql`u.id`, sql`u.visibility`, viewerId)

  const marks = (type: "like" | "listen", table: SQL) => sql`
    select ${type}::text as type, m.user_id, ${toMillis(sql`m.created_at`)} as at,
      m.song_id, m.album_id, null::uuid as id, null::uuid as followed_id,
      null::uuid as playlist_id
    from ${table} m
    join public.users u on u.id = m.user_id
    where ${followedByViewer(sql`m.user_id`)} and ${canSeeProfile}`

  return sql`
    select 'review' as type, r.user_id, ${toMillis(sql`r.created_at`)} as at,
      r.song_id, r.album_id, r.id, null::uuid as followed_id,
      null::uuid as playlist_id
    from public.reviews r
    where ${followedByViewer(sql`r.user_id`)}
      and ${isVisible(sql`r.user_id`, sql`r.visibility`, viewerId)}
    union all
    ${marks("like", sql`public.likes`)}
    union all
    ${marks("listen", sql`public.listens`)}
    union all
    select 'follow', f.follower_id, ${toMillis(sql`f.created_at`)},
      null, null, null, f.followed_id, null
    from public.follows f
    join public.users u on u.id = f.follower_id
    where ${followedByViewer(sql`f.follower_id`)} and ${canSeeProfile}
      and ${notBlocked(sql`f.followed_id`)}
    union all
    select 'playlist', p.user_id, ${toMillis(sql`p.created_at`)},
      null, null, null, null, p.id
    from public.playlists p
    where ${followedByViewer(sql`p.user_id`)}
      and ${isVisible(sql`p.user_id`, sql`p.visibility`, viewerId)}`
}

function toItem(row: FeedRow): FeedItem {
  const base = {
    user: row.user,
    createdAt: new Date(row.createdAt).toISOString(),
  }
  if (row.type === "follow") {
    return { ...base, type: row.type, followed: row.followed }
  }
  if (row.type === "playlist") {
    return { ...base, type: row.type, playlist: row.playlist }
  }
  if (row.type === "review") {
    return { ...base, type: row.type, media: row.media, review: row.review }
  }
  return { ...base, type: row.type, media: row.media }
}

// Newest first. "rank" keeps items with the same time in one answer, so the
// next load can start before the last time.
export async function getFeed(
  db: Db,
  viewerId: string,
  before?: string
): Promise<FeedResponse> {
  const older = before ? sql`where e.at < ${before}::timestamptz` : sql``
  const result = await db.execute<FeedRow>(sql`
    with ranked as (
      select e.*, rank() over (order by e.at desc) as rank,
        count(*) over ()::int as total
      from (${events(viewerId)}) e
      ${older}
    )
    select r.type, r.at as "createdAt", r.total,
      json_build_object('id', u.id, 'name', u.name, 'imageUrl', u.image_url) as "user",
      ${media},
      json_build_object(
        'id', rv.id, 'rating', rv.rating::float, 'text', rv.text,
        'likeCount', ${likeCount}, 'isLiked', ${likedBy(viewerId)}
      ) as review,
      json_build_object('id', fu.id, 'name', fu.name, 'imageUrl', fu.image_url) as followed,
      json_build_object('id', p.id, 'name', p.name) as playlist
    from ranked r
    join public.users u on u.id = r.user_id
    ${joinMedia}
    left join public.reviews rv on rv.id = r.id
    left join public.users fu on fu.id = r.followed_id
    left join public.playlists p on p.id = r.playlist_id
    where r.rank <= ${FEED_PAGE_SIZE}
    order by r.at desc, r.type, r.user_id, r.song_id, r.album_id,
      r.followed_id, r.playlist_id
  `)
  return {
    items: result.rows.map(toItem),
    hasMore: (result.rows[0]?.total ?? 0) > result.rows.length,
  }
}
