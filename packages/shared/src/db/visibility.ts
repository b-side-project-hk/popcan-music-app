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
