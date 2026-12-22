import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { getMyPlaylists } from "@workspace/shared/db/playlist-list"
import { myPlaylistsQuerySchema } from "@workspace/shared/schemas/playlists"

export async function GET(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const query = myPlaylistsQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams)
  )
  if (!query.success) {
    return Response.json({ error: "Invalid filter" }, { status: 400 })
  }
  return Response.json({
    playlists: await getMyPlaylists(getDb(), user.id, query.data),
  })
}
