import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { savePlaylist, unsavePlaylist } from "@workspace/shared/db/playlists"
import { parseUuid } from "@workspace/shared/schemas/reviews"

import { refusePlaylist } from "@/lib/playlist-refusal"

type Context = { params: Promise<{ id: string }> }

export async function POST(request: Request, { params }: Context) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const playlistId = parseUuid((await params).id)
  const result =
    playlistId === null
      ? "not_found"
      : await savePlaylist(getDb(), playlistId, user.id)
  if (result === "own_playlist") {
    return Response.json({ error: "Your own playlist" }, { status: 403 })
  }
  return result === "saved"
    ? new Response(null, { status: 204 })
    : refusePlaylist(result)
}

export async function DELETE(request: Request, { params }: Context) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const playlistId = parseUuid((await params).id)
  if (playlistId !== null) {
    await unsavePlaylist(getDb(), playlistId, user.id)
  }
  return new Response(null, { status: 204 })
}
