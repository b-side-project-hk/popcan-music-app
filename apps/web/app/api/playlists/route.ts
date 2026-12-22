import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { getPlaylists } from "@workspace/shared/db/playlist-list"
import { createPlaylist } from "@workspace/shared/db/playlists"
import {
  createPlaylistSchema,
  playlistsQuerySchema,
} from "@workspace/shared/schemas/playlists"

export async function GET(request: Request) {
  const query = playlistsQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams)
  )
  if (!query.success) {
    return Response.json({ error: "Invalid filter" }, { status: 400 })
  }
  const user = await getCurrentUser(request.headers)
  if (!user && query.data.from === "following") {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  return Response.json(await getPlaylists(getDb(), query.data, user?.id))
}

export async function POST(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const body = createPlaylistSchema.safeParse(
    await request.json().catch(() => null)
  )
  if (!body.success) {
    return Response.json({ error: "Invalid playlist" }, { status: 400 })
  }
  return Response.json(await createPlaylist(getDb(), user.id, body.data), {
    status: 201,
  })
}
