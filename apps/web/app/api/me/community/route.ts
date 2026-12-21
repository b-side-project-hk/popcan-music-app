import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { getCommunity } from "@workspace/shared/db/community"
import { communityQuerySchema } from "@workspace/shared/schemas/community"

export async function GET(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const query = communityQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams)
  )
  if (!query.success) {
    return Response.json({ error: "Invalid filter" }, { status: 400 })
  }
  return Response.json(await getCommunity(getDb(), user.id, query.data))
}
