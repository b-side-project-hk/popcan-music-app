import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { getPlaylist } from "@workspace/shared/db/playlist-list"
import { deletePlaylist, updatePlaylist } from "@workspace/shared/db/playlists"
import { updatePlaylistSchema } from "@workspace/shared/schemas/playlists"
import { parseUuid } from "@workspace/shared/schemas/reviews"

import { refusePlaylist } from "@/lib/playlist-refusal"

type Context = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: Context) {
  const user = await getCurrentUser(request.headers)
  const playlistId = parseUuid((await params).id)
  const playlist =
    playlistId === null
      ? null
      : await getPlaylist(getDb(), playlistId, user?.id)
  return playlist ? Response.json(playlist) : refusePlaylist("not_found")
}

export async function PATCH(request: Request, { params }: Context) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const body = updatePlaylistSchema.safeParse(
    await request.json().catch(() => null)
  )
  if (!body.success) {
    return Response.json({ error: "Invalid playlist" }, { status: 400 })
  }
  const playlistId = parseUuid((await params).id)
  const result =
    playlistId === null
      ? "not_found"
      : await updatePlaylist(getDb(), playlistId, user.id, body.data)
  return typeof result === "string"
    ? refusePlaylist(result)
    : Response.json(result)
}

export async function DELETE(request: Request, { params }: Context) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const playlistId = parseUuid((await params).id)
  const result =
    playlistId === null
      ? "not_found"
      : await deletePlaylist(getDb(), playlistId, user.id)
  return result === "deleted"
    ? new Response(null, { status: 204 })
    : refusePlaylist(result)
}
