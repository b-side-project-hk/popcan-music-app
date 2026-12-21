import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { getMarkList } from "@workspace/shared/db/mark-list"
import { addMark, removeMark, type MarkKind } from "@workspace/shared/db/marks"
import {
  markBodySchema,
  markListQuerySchema,
  markQuerySchema,
} from "@workspace/shared/schemas/marks"

const NOT_SIGNED_IN = { error: "Not signed in" }
const NO_TARGET = { error: "Send one of songId or albumId" }

// The GET handler of /api/me/likes and /api/me/listens.
export async function handleListMarks(request: Request, kind: MarkKind) {
  const user = await getCurrentUser(request.headers)
  if (!user) return Response.json(NOT_SIGNED_IN, { status: 401 })

  const query = markListQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams)
  )
  if (!query.success) {
    return Response.json({ error: "Invalid filter" }, { status: 400 })
  }
  return Response.json(await getMarkList(getDb(), kind, user.id, query.data))
}

// The POST handler of /api/me/likes and /api/me/listens.
export async function handleAddMark(request: Request, kind: MarkKind) {
  const user = await getCurrentUser(request.headers)
  if (!user) return Response.json(NOT_SIGNED_IN, { status: 401 })

  const target = markBodySchema.safeParse(
    await request.json().catch(() => null)
  )
  if (!target.success) return Response.json(NO_TARGET, { status: 400 })

  if (!(await addMark(getDb(), kind, user.id, target.data))) {
    return Response.json({ error: "Not found" }, { status: 404 })
  }
  return new Response(null, { status: 204 })
}

// The DELETE handler of /api/me/likes and /api/me/listens.
export async function handleRemoveMark(request: Request, kind: MarkKind) {
  const user = await getCurrentUser(request.headers)
  if (!user) return Response.json(NOT_SIGNED_IN, { status: 401 })

  const target = markQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams)
  )
  if (!target.success) return Response.json(NO_TARGET, { status: 400 })

  await removeMark(getDb(), kind, user.id, target.data)
  return new Response(null, { status: 204 })
}
