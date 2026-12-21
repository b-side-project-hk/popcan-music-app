import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { getAlbum } from "@workspace/shared/db/albums"
import { parseAlbumId } from "@workspace/shared/schemas/albums"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const albumId = parseAlbumId((await params).id)
  const user = await getCurrentUser(request.headers)
  const album =
    albumId === null ? null : await getAlbum(getDb(), albumId, user?.id)
  if (!album) {
    return Response.json({ error: "Album not found" }, { status: 404 })
  }
  return Response.json(album)
}
