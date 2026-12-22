import { and, eq, inArray, sql } from "drizzle-orm"

import type { Db, Tx } from "@workspace/shared/db/client"
import { notifications } from "@workspace/shared/db/schema"
import { notBlocked } from "@workspace/shared/db/visibility"

// A follow has no review.
type Event = { actorId: string; userId: string } & (
  | { type: "follow" }
  | { type: "review_like"; reviewId: string }
)

// Makes nothing for the user's own action, when the user turned notifications
// off, or when either one blocked the other.
export async function addNotification(tx: Tx, event: Event): Promise<void> {
  const { actorId, userId, type } = event
  const reviewId = event.type === "review_like" ? event.reviewId : null

  await tx.execute(sql`
    insert into public.notifications (user_id, actor_id, type, review_id)
    select u.id, ${actorId}::uuid, ${type}, ${reviewId}::uuid
    from public.users u
    where u.id = ${userId} and u.id <> ${actorId}::uuid
      and u.notifications_enabled
      and ${notBlocked(sql`u.id`, actorId)}
  `)
}

export async function removeNotification(tx: Tx, event: Event): Promise<void> {
  await tx
    .delete(notifications)
    .where(
      and(
        eq(notifications.userId, event.userId),
        eq(notifications.actorId, event.actorId),
        eq(notifications.type, event.type),
        event.type === "review_like"
          ? eq(notifications.reviewId, event.reviewId)
          : undefined
      )
    )
}

// IDs of other users' notifications are ignored.
export async function markNotificationsRead(
  db: Db,
  userId: string,
  ids: string[]
): Promise<void> {
  await db
    .update(notifications)
    .set({ isRead: true })
    .where(
      and(eq(notifications.userId, userId), inArray(notifications.id, ids))
    )
}
