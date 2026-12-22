import { and, eq, inArray, or, sql, type SQL } from "drizzle-orm"

import type { Db, Tx } from "@workspace/shared/db/client"
import {
  addNotification,
  removeNotification,
} from "@workspace/shared/db/notifications"
import { blocks, follows, users } from "@workspace/shared/db/schema"
import { escapeLike } from "@workspace/shared/db/songs"
import { notBlocked } from "@workspace/shared/db/visibility"
import {
  MEMBERS_PAGE_SIZE,
  type CommunityQuery,
  type CommunityType,
  type MembersQuery,
} from "@workspace/shared/schemas/community"
import type {
  CommunityResponse,
  MembersResponse,
  UserRef,
} from "@workspace/shared/types"

// The queries here call public.users "u". The email must never be selected.
const memberColumns = sql`u.id, u.name, u.image_url as "imageUrl"`

function pageOf<T>(rows: T[]): { users: T[]; hasMore: boolean } {
  return {
    users: rows.slice(0, MEMBERS_PAGE_SIZE),
    hasMore: rows.length > MEMBERS_PAGE_SIZE,
  }
}

function limitTo(page: number): SQL {
  return sql`limit ${MEMBERS_PAGE_SIZE + 1}
    offset ${(page - 1) * MEMBERS_PAGE_SIZE}`
}

// Each list is a join from the user's own rows to the other member.
function listSource(type: CommunityType, userId: string): SQL {
  if (type === "following") {
    return sql`public.follows l join public.users u on u.id = l.followed_id
      where l.follower_id = ${userId}`
  }
  if (type === "followers") {
    return sql`public.follows l join public.users u on u.id = l.follower_id
      where l.followed_id = ${userId}`
  }
  return sql`public.blocks l join public.users u on u.id = l.blocked_id
    where l.blocker_id = ${userId}`
}

// Newest first. The ID settles ties, so pages never repeat a member.
export async function getCommunity(
  db: Db,
  userId: string,
  { type, page }: CommunityQuery
): Promise<CommunityResponse> {
  const result = await db.execute<UserRef>(sql`
    select ${memberColumns}
    from ${listSource(type, userId)}
    order by l.created_at desc, u.id
    ${limitTo(page)}
  `)
  return pageOf(result.rows)
}

// Searches all members by name. Without a word, suggests members to follow.
export async function getMembers(
  db: Db,
  userId: string,
  { q, page }: MembersQuery
): Promise<MembersResponse> {
  const isFollowing = sql`exists (
    select 1 from public.follows f
    where f.follower_id = ${userId} and f.followed_id = u.id
  )`
  const sharedInterests = sql`(
    select count(*) from public.user_interests mine
    join public.user_interests theirs on theirs.name = mine.name
    where mine.user_id = ${userId} and theirs.user_id = u.id
  )`
  const followedByMine = sql`(
    select count(*) from public.follows mine
    join public.follows theirs on theirs.follower_id = mine.followed_id
    where mine.follower_id = ${userId} and theirs.followed_id = u.id
  )`
  // A new account has no name until the sign-up name step.
  const filters = [
    sql`u.id <> ${userId}`,
    sql`u.name <> ''`,
    notBlocked(sql`u.id`, userId),
    q ? sql`u.name ilike ${`%${escapeLike(q)}%`}` : sql`not ${isFollowing}`,
  ]
  const order = q
    ? sql`u.name, u.id`
    : sql`${sharedInterests} + ${followedByMine} desc, u.created_at desc, u.id`

  const result = await db.execute<MembersResponse["users"][number]>(sql`
    select ${memberColumns}, ${isFollowing} as "isFollowing"
    from public.users u
    where ${sql.join(filters, sql` and `)}
    order by ${order}
    ${limitTo(page)}
  `)
  return pageOf(result.rows)
}

// Locks both accounts, in ID order, so a follow and a block of the same two
// members never mix. Returns false when the other account does not exist.
async function lockPair(
  tx: Tx,
  userId: string,
  otherId: string
): Promise<boolean> {
  const rows = await tx
    .select({ id: users.id })
    .from(users)
    .where(inArray(users.id, [userId, otherId]))
    .orderBy(users.id)
    .for("no key update")
  return rows.length === 2
}

// Either one blocked the other.
function blockBetween(userId: string, otherId: string) {
  return or(
    and(eq(blocks.blockerId, userId), eq(blocks.blockedId, otherId)),
    and(eq(blocks.blockerId, otherId), eq(blocks.blockedId, userId))
  )
}

export async function followMember(
  db: Db,
  userId: string,
  otherId: string
): Promise<"followed" | "own_account" | "not_found" | "blocked"> {
  if (otherId.toLowerCase() === userId) return "own_account"
  return db.transaction(async (tx) => {
    if (!(await lockPair(tx, userId, otherId))) return "not_found"
    const [block] = await tx
      .select({ blockerId: blocks.blockerId })
      .from(blocks)
      .where(blockBetween(userId, otherId))
      .limit(1)
    if (block) return "blocked"
    const [follow] = await tx
      .insert(follows)
      .values({ followerId: userId, followedId: otherId })
      .onConflictDoNothing()
      .returning({ followedId: follows.followedId })
    if (follow) {
      await addNotification(tx, {
        type: "follow",
        actorId: userId,
        userId: otherId,
      })
    }
    return "followed"
  })
}

export async function unfollowMember(
  db: Db,
  userId: string,
  otherId: string
): Promise<void> {
  await db.transaction(async (tx) => {
    const [follow] = await tx
      .delete(follows)
      .where(
        and(eq(follows.followerId, userId), eq(follows.followedId, otherId))
      )
      .returning({ followedId: follows.followedId })
    if (follow) {
      await removeNotification(tx, {
        type: "follow",
        actorId: userId,
        userId: follow.followedId,
      })
    }
  })
}

// Blocking also removes the follows in both directions.
export async function blockMember(
  db: Db,
  userId: string,
  otherId: string
): Promise<"blocked" | "own_account" | "not_found"> {
  if (otherId.toLowerCase() === userId) return "own_account"
  return db.transaction(async (tx) => {
    if (!(await lockPair(tx, userId, otherId))) return "not_found"
    await tx
      .insert(blocks)
      .values({ blockerId: userId, blockedId: otherId })
      .onConflictDoNothing()
    await tx
      .delete(follows)
      .where(
        or(
          and(eq(follows.followerId, userId), eq(follows.followedId, otherId)),
          and(eq(follows.followerId, otherId), eq(follows.followedId, userId))
        )
      )
    await removeNotification(tx, {
      type: "follow",
      actorId: userId,
      userId: otherId,
    })
    await removeNotification(tx, {
      type: "follow",
      actorId: otherId,
      userId,
    })
    return "blocked"
  })
}

export async function unblockMember(
  db: Db,
  userId: string,
  otherId: string
): Promise<void> {
  await db
    .delete(blocks)
    .where(and(eq(blocks.blockerId, userId), eq(blocks.blockedId, otherId)))
}
