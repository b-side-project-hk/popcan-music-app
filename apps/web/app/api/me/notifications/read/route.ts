import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { markNotificationsRead } from "@workspace/shared/db/notifications"
import { readNotificationsSchema } from "@workspace/shared/schemas/notifications"

export async function POST(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const body = readNotificationsSchema.safeParse(
    await request.json().catch(() => null)
  )
  if (!body.success) {
    return Response.json({ error: "Invalid input" }, { status: 400 })
  }
  await markNotificationsRead(getDb(), user.id, body.data.ids)
  return new Response(null, { status: 204 })
}
