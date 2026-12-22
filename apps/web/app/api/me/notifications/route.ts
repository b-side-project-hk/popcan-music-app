import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { getNotifications } from "@workspace/shared/db/notification-list"

export async function GET(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  return Response.json({
    notifications: await getNotifications(getDb(), user.id),
  })
}
