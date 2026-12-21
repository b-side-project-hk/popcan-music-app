import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import {
  addSongs,
  orderSongs,
  removeSongs,
} from "@workspace/shared/db/playlists"
import {
  addSongsSchema,
  orderSongsSchema,
  removeSongsSchema,
} from "@workspace/shared/schemas/playlists"
import { parseUuid } from "@workspace/shared/schemas/reviews"

import { refusePlaylist } from "@/lib/playlist-refusal"

type Context = { params: Promise<{ id: string }> }

export async function POST(request: Request, { params }: Context) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const body = addSongsSchema.safeParse(await request.json().catch(() => null))
  if (!body.success) {
    return Response.json({ error: "Invalid songs" }, { status: 400 })
  }
  const playlistId = parseUuid((await params).id)
  const result =
    playlistId === null
      ? "not_found"
      : await addSongs(getDb(), playlistId, user.id, body.data.songIds)
  if (result === "unknown_song") {
    return Response.json({ error: "Unknown song" }, { status: 400 })
  }
  return result === "added"
    ? new Response(null, { status: 204 })
    : refusePlaylist(result)
}

export async function PUT(request: Request, { params }: Context) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const body = orderSongsSchema.safeParse(
    await request.json().catch(() => null)
  )
  if (!body.success) {
    return Response.json({ error: "Invalid songs" }, { status: 400 })
  }
  const playlistId = parseUuid((await params).id)
  const result =
    playlistId === null
      ? "not_found"
      : await orderSongs(getDb(), playlistId, user.id, body.data.songIds)
  if (result === "wrong_songs") {
    return Response.json(
      { error: "Songs do not match the playlist" },
      { status: 400 }
    )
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
  const query = removeSongsSchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams)
  )
  if (!query.success) {
    return Response.json({ error: "No song IDs" }, { status: 400 })
  }
  const playlistId = parseUuid((await params).id)
  const result =
    playlistId === null
      ? "not_found"
      : await removeSongs(getDb(), playlistId, user.id, query.data.songIds)
  return result === "removed"
    ? new Response(null, { status: 204 })
    : refusePlaylist(result)
}
