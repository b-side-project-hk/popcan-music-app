import { sql, type SQL } from "drizzle-orm"

// Who may see something a user owns: a review, a playlist or a profile.
export function isVisible(
  ownerId: SQL,
  visibility: SQL,
  viewerId: string | undefined
): SQL {
  if (!viewerId) return sql`${visibility} = 'public'`
  return sql`(
    ${ownerId} = ${viewerId}
    or ${visibility} = 'public'
    or (${visibility} = 'followers' and exists (
      select 1 from public.follows f
      where f.follower_id = ${viewerId} and f.followed_id = ${ownerId}
    ))
  )`
}

// True when neither of the two users blocked the other.
export function notBlocked(memberId: SQL, userId: string): SQL {
  return sql`not exists (
    select 1 from public.blocks b
    where (b.blocker_id = ${userId} and b.blocked_id = ${memberId})
      or (b.blocker_id = ${memberId} and b.blocked_id = ${userId})
  )`
}
