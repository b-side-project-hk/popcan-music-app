import { getCurrentUser } from "@workspace/shared/auth/auth"
import { pictureUploadSchema } from "@workspace/shared/schemas/me"
import { createPictureUpload } from "@workspace/shared/storage/picture"

export async function POST(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const body = pictureUploadSchema.safeParse(
    await request.json().catch(() => null)
  )
  if (!body.success) {
    return Response.json({ error: "Invalid input" }, { status: 400 })
  }
  const upload = createPictureUpload(user.id, body.data)
  if (!upload) {
    return Response.json({ error: "Uploads are not set up" }, { status: 500 })
  }
  return Response.json(upload)
}
