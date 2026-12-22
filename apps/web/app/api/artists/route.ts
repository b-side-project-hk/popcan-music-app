import { getPopularArtists } from "@workspace/shared/db/artists"
import { getDb } from "@workspace/shared/db/client"

export async function GET() {
  return Response.json(await getPopularArtists(getDb()))
}
