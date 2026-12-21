import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { getProfile } from "@workspace/shared/db/profile"
import { parseUuid } from "@workspace/shared/schemas/reviews"

type Context = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: Context) {
  const userId = parseUuid((await params).id)
  const viewer = await getCurrentUser(request.headers)
  const profile =
    userId === null ? null : await getProfile(getDb(), userId, viewer?.id)
  if (!profile) {
    return Response.json({ error: "User not found" }, { status: 404 })
  }
  return Response.json(profile)
}
