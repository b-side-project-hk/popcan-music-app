import { getDb } from "@workspace/shared/db/client"
import { getAlbum } from "@workspace/shared/db/albums"
import { parseAlbumId } from "@workspace/shared/schemas/albums"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const albumId = parseAlbumId((await params).id)
  const album = albumId === null ? null : await getAlbum(getDb(), albumId)
  if (!album) {
    return Response.json({ error: "Album not found" }, { status: 404 })
  }
  return Response.json(album)
}
