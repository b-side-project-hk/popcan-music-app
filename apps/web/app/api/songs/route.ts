import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { getSongs } from "@workspace/shared/db/songs"
import { songsQuerySchema } from "@workspace/shared/schemas/songs"

export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams)
  const query = songsQuerySchema.safeParse(params)
  if (!query.success) {
    return Response.json({ error: "Invalid filter" }, { status: 400 })
  }
  const user = await getCurrentUser(request.headers)
  return Response.json(await getSongs(getDb(), query.data, user?.id))
}
