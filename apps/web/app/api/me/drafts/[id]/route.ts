import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { deleteDraft } from "@workspace/shared/db/drafts"
import { parseUuid } from "@workspace/shared/schemas/reviews"

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const draftId = parseUuid((await params).id)
  if (draftId === null || !(await deleteDraft(getDb(), draftId, user.id))) {
    return Response.json({ error: "Draft not found" }, { status: 404 })
  }
  return new Response(null, { status: 204 })
}
