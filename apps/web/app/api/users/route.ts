import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { getMembers } from "@workspace/shared/db/community"
import { membersQuerySchema } from "@workspace/shared/schemas/community"

export async function GET(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const query = membersQuerySchema.parse(
    Object.fromEntries(new URL(request.url).searchParams)
  )
  return Response.json(await getMembers(getDb(), user.id, query))
}
