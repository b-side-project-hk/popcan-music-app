import { sql, type SQL } from "drizzle-orm"

import { albumArtistNames } from "@workspace/shared/db/albums"
import type { Db } from "@workspace/shared/db/client"
import { artistNames } from "@workspace/shared/db/songs"
import { isVisible } from "@workspace/shared/db/visibility"
import type { MarkTarget } from "@workspace/shared/schemas/marks"
import {
  REVIEWS_PAGE_SIZE,
  type MyReviewsQuery,
  type ReviewPage,
} from "@workspace/shared/schemas/reviews"
import type {
  MediaItem,
  Review,
  ReviewsResponse,
  UserDraft,
  UserReview,
  UserReviewsResponse,
} from "@workspace/shared/types"

// The queries here call public.reviews "r".
export const likeCount = sql`(select count(*)::int from public.review_likes l where l.review_id = r.id)`

// The "media" column of a review or draft. Needs "joinMedia".
export const media = sql`case when r.song_id is not null then json_build_object(
    'type', 'song', 'id', curated.songs.id, 'title', curated.songs.song_name,
    'artist', ${artistNames}, 'imageUrl', curated.songs.image_url
  ) else json_build_object(
    'type', 'album', 'id', al.id, 'title', al.album_name,
    'artist', ${albumArtistNames}, 'imageUrl', al.image_url
  ) end as media`

export const joinMedia = sql`left join curated.songs on curated.songs.id = r.song_id
  left join curated.albums al on al.id = r.album_id`

// The ID settles ties, so pages never repeat a review.
const ORDERS: Record<ReviewPage["sort"], SQL> = {
  popularity: sql`"likeCount" desc, r.created_at desc, r.id`,
  newest: sql`r.created_at desc, r.id`,
}

export function likedBy(userId: string): SQL {
  return sql`exists (
    select 1 from public.review_likes mine
    where mine.review_id = r.id and mine.user_id = ${userId}
  )`
}

function paginate({ sort, page }: ReviewPage): SQL {
  return sql`order by ${ORDERS[sort]}
    limit ${REVIEWS_PAGE_SIZE + 1} offset ${(page - 1) * REVIEWS_PAGE_SIZE}`
}

// The reviews of one song or album that the viewer may see.
export async function getReviews(
  db: Db,
  target: MarkTarget,
  page: ReviewPage,
  viewerId?: string
): Promise<ReviewsResponse> {
  const ofTarget =
    "songId" in target
      ? sql`r.song_id = ${target.songId}`
      : sql`r.album_id = ${target.albumId}`

  const result = await db.execute<Review>(sql`
    select r.id,
      json_build_object('id', u.id, 'name', u.name, 'imageUrl', u.image_url) as "user",
      r.rating::float as rating, r.text, ${likeCount} as "likeCount",
      ${viewerId ? likedBy(viewerId) : sql`false`} as "isLiked",
      r.created_at as "createdAt"
    from public.reviews r
    join public.users u on u.id = r.user_id
    where ${ofTarget}
      and ${isVisible(sql`r.user_id`, sql`r.visibility`, viewerId)}
    ${paginate(page)}
  `)
  return {
    reviews: result.rows.slice(0, REVIEWS_PAGE_SIZE).map((row) => ({
      ...row,
      createdAt: new Date(row.createdAt).toISOString(),
    })),
    hasMore: result.rows.length > REVIEWS_PAGE_SIZE,
  }
}

// The reviews the user wrote, or other people's reviews the user liked.
export async function getUserReviews(
  db: Db,
  userId: string,
  query: MyReviewsQuery
): Promise<UserReviewsResponse> {
  const ofType =
    query.type === "written"
      ? sql`r.user_id = ${userId}`
      : sql`r.user_id <> ${userId} and ${likedBy(userId)}
          and ${isVisible(sql`r.user_id`, sql`r.visibility`, userId)}`

  const result = await db.execute<UserReview>(sql`
    select r.id,
      ${media},
      json_build_object('id', u.id, 'name', u.name) as "user",
      r.rating::float as rating, r.text, r.visibility,
      ${likeCount} as "likeCount"
    from public.reviews r
    join public.users u on u.id = r.user_id
    ${joinMedia}
    where ${ofType}
    ${paginate(query)}
  `)
  return {
    reviews: result.rows.slice(0, REVIEWS_PAGE_SIZE),
    hasMore: result.rows.length > REVIEWS_PAGE_SIZE,
  }
}

// The songs and albums of the owner's reviews that the viewer may see.
export async function getReviewedMedia(
  db: Db,
  ownerId: string,
  viewerId: string | undefined,
  limit: number
): Promise<(MediaItem & { rating: number })[]> {
  const result = await db.execute<{ media: MediaItem; rating: number }>(sql`
    select ${media}, r.rating::float as rating
    from public.reviews r
    ${joinMedia}
    where r.user_id = ${ownerId}
      and ${isVisible(sql`r.user_id`, sql`r.visibility`, viewerId)}
    order by r.created_at desc, r.id
    limit ${limit}
  `)
  return result.rows.map((row) => ({ ...row.media, rating: row.rating }))
}

// All the user's drafts, the last saved first.
export async function getDrafts(db: Db, userId: string): Promise<UserDraft[]> {
  const result = await db.execute<UserDraft>(sql`
    select r.id, ${media}, r.rating::float as rating, r.text, r.visibility,
      r.updated_at as "updatedAt"
    from public.review_drafts r
    ${joinMedia}
    where r.user_id = ${userId}
    order by r.updated_at desc, r.id
  `)
  return result.rows.map((row) => ({
    ...row,
    updatedAt: new Date(row.updatedAt).toISOString(),
  }))
}
