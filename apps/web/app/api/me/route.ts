import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { getMe, updateMe } from "@workspace/shared/db/me"
import { updateMeSchema } from "@workspace/shared/schemas/me"
import { isOwnPictureUrl } from "@workspace/shared/storage/picture"

export async function GET(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  return Response.json(await getMe(getDb(), user.id))
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const body = updateMeSchema.safeParse(await request.json().catch(() => null))
  if (
    !body.success ||
    (typeof body.data.imageUrl === "string" &&
      !isOwnPictureUrl(user.id, body.data.imageUrl))
  ) {
    return Response.json({ error: "Invalid input" }, { status: 400 })
  }
  await updateMe(getDb(), user.id, body.data)
  return Response.json(await getMe(getDb(), user.id))
}
