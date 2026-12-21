import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { getFeed } from "@workspace/shared/db/feed"
import { feedQuerySchema } from "@workspace/shared/schemas/feed"

export async function GET(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const query = feedQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams)
  )
  if (!query.success) {
    return Response.json({ error: "Invalid time" }, { status: 400 })
  }
  return Response.json(await getFeed(getDb(), user.id, query.data.before))
}
