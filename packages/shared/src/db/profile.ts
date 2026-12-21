import { asc, eq, sql } from "drizzle-orm"

import type { Db } from "@workspace/shared/db/client"
import { getMarkList } from "@workspace/shared/db/mark-list"
import { getReviewedMedia } from "@workspace/shared/db/review-list"
import { userInterests } from "@workspace/shared/db/schema"
import { isVisible } from "@workspace/shared/db/visibility"
import type { UserProfile } from "@workspace/shared/types"

const PROFILE_ROW_SIZE = 20

type ProfileRow = {
  id: string
  name: string
  imageUrl: string | null
  description: string
  canSee: boolean
  isFollowing: boolean
  followerCount: number
  followingCount: number
}

// A member's profile as the viewer may see it. The email must never be selected.
export async function getProfile(
  db: Db,
  userId: string,
  viewerId?: string
): Promise<UserProfile | null> {
  const isFollowing = viewerId
    ? sql`exists (
        select 1 from public.follows f
        where f.follower_id = ${viewerId} and f.followed_id = u.id
      )`
    : sql`false`
  const result = await db.execute<ProfileRow>(sql`
    select u.id, u.name, u.image_url as "imageUrl",
      coalesce(u.description, '') as description,
      ${isVisible(sql`u.id`, sql`u.visibility`, viewerId)} as "canSee",
      ${isFollowing} as "isFollowing",
      (select count(*)::int from public.follows f
        where f.followed_id = u.id) as "followerCount",
      (select count(*)::int from public.follows f
        where f.follower_id = u.id) as "followingCount"
    from public.users u
    where u.id = ${userId}
  `)
  const row = result.rows[0]
  if (!row) return null

  const { canSee, followerCount, followingCount, ...rest } = row
  const shown = {
    id: rest.id,
    name: rest.name,
    imageUrl: rest.imageUrl,
    description: rest.description,
    ...(viewerId ? { isFollowing: rest.isFollowing } : {}),
  }
  if (!canSee) return { ...shown, isPrivate: true }

  const newest = { type: "all", sort: "newest", page: 1 } as const
  const [interests, listened, liked, reviewed] = await Promise.all([
    db
      .select({ name: userInterests.name })
      .from(userInterests)
      .where(eq(userInterests.userId, userId))
      .orderBy(asc(userInterests.name)),
    getMarkList(db, "listens", userId, newest, PROFILE_ROW_SIZE),
    getMarkList(db, "likes", userId, newest, PROFILE_ROW_SIZE),
    getReviewedMedia(db, userId, viewerId, PROFILE_ROW_SIZE),
  ])
  return {
    ...shown,
    isPrivate: false,
    followerCount,
    followingCount,
    interests: interests.map((interest) => interest.name),
    listened: listened.items,
    liked: liked.items,
    reviewed,
  }
}
