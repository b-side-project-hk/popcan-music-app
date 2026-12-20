import { getDb } from "@workspace/shared/db/client"
import { getSong } from "@workspace/shared/db/songs"
import { parseSongId } from "@workspace/shared/schemas/songs"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const songId = parseSongId((await params).id)
  const song = songId === null ? null : await getSong(getDb(), songId)
  if (!song) {
    return Response.json({ error: "Song not found" }, { status: 404 })
  }
  return Response.json(song)
}
