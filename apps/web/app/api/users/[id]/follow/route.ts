import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { followMember, unfollowMember } from "@workspace/shared/db/community"
import { parseUuid } from "@workspace/shared/schemas/reviews"

type Context = { params: Promise<{ id: string }> }

export async function POST(request: Request, { params }: Context) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const otherId = parseUuid((await params).id)
  const result =
    otherId === null
      ? "not_found"
      : await followMember(getDb(), user.id, otherId)
  if (result === "own_account") {
    return Response.json({ error: "Your own account" }, { status: 400 })
  }
  if (result === "not_found") {
    return Response.json({ error: "User not found" }, { status: 404 })
  }
  if (result === "blocked") {
    return Response.json({ error: "Blocked" }, { status: 403 })
  }
  return new Response(null, { status: 204 })
}

export async function DELETE(request: Request, { params }: Context) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const otherId = parseUuid((await params).id)
  if (otherId !== null) await unfollowMember(getDb(), user.id, otherId)
  return new Response(null, { status: 204 })
}
