import { sql } from "drizzle-orm"

import type { Db } from "@workspace/shared/db/client"
import { joinMedia, media } from "@workspace/shared/db/review-list"
import { notBlocked } from "@workspace/shared/db/visibility"
import type {
  MediaItem,
  NotificationItem,
  UserRef,
} from "@workspace/shared/types"

const READ_NOTIFICATION_DAYS = 5

type NotificationRow = {
  id: string
  type: NotificationItem["type"]
  user: UserRef
  isRead: boolean
  createdAt: string
  media: MediaItem
}

export async function getNotifications(
  db: Db,
  userId: string
): Promise<NotificationItem[]> {
  const result = await db.execute<NotificationRow>(sql`
    select n.id, n.type,
      json_build_object('id', u.id, 'name', u.name, 'imageUrl', u.image_url) as "user",
      n.is_read as "isRead", n.created_at as "createdAt",
      ${media}
    from public.notifications n
    join public.users u on u.id = n.actor_id
    left join public.reviews r on r.id = n.review_id
    ${joinMedia}
    where n.user_id = ${userId}
      and (not n.is_read
        or n.created_at >= now() - make_interval(days => ${READ_NOTIFICATION_DAYS}))
      and ${notBlocked(sql`u.id`, userId)}
    order by n.created_at desc, n.id
  `)
  return result.rows.map(({ type, media, createdAt, ...row }) => {
    const base = { ...row, createdAt: new Date(createdAt).toISOString() }
    return type === "follow" ? { ...base, type } : { ...base, type, media }
  })
}
