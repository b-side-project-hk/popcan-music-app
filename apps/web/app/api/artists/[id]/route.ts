import { getDb } from "@workspace/shared/db/client"
import { getArtist } from "@workspace/shared/db/artist"
import { parseArtistId } from "@workspace/shared/schemas/artists"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const artistId = parseArtistId((await params).id)
  const artist = artistId === null ? null : await getArtist(getDb(), artistId)
  if (!artist) {
    return Response.json({ error: "Artist not found" }, { status: 404 })
  }
  return Response.json(artist)
}
