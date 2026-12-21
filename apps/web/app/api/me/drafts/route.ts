import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { saveDraft } from "@workspace/shared/db/drafts"
import { getDrafts } from "@workspace/shared/db/review-list"
import { saveDraftSchema } from "@workspace/shared/schemas/reviews"

export async function GET(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  return Response.json({ drafts: await getDrafts(getDb(), user.id) })
}

export async function PUT(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const body = saveDraftSchema.safeParse(await request.json().catch(() => null))
  if (!body.success) {
    return Response.json({ error: "Invalid draft" }, { status: 400 })
  }
  const draft = await saveDraft(getDb(), user.id, body.data)
  if (draft === "not_found") {
    return Response.json({ error: "Not found" }, { status: 404 })
  }
  return Response.json(draft)
}
