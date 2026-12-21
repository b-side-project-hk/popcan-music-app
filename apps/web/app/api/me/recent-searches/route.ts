import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import {
  getRecentSearches,
  saveRecentSearch,
} from "@workspace/shared/db/recent-searches"
import { recentSearchBodySchema } from "@workspace/shared/schemas/recent-searches"

const NOT_SIGNED_IN = { error: "Not signed in" }

export async function GET(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) return Response.json(NOT_SIGNED_IN, { status: 401 })

  return Response.json({ items: await getRecentSearches(getDb(), user.id) })
}

export async function POST(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) return Response.json(NOT_SIGNED_IN, { status: 401 })

  const target = recentSearchBodySchema.safeParse(
    await request.json().catch(() => null)
  )
  if (!target.success) {
    return Response.json(
      { error: "Send one of songId, albumId, artistId or playlistId" },
      { status: 400 }
    )
  }
  if (!(await saveRecentSearch(getDb(), user.id, target.data))) {
    return Response.json({ error: "Not found" }, { status: 404 })
  }
  return new Response(null, { status: 204 })
}
