import { getDb } from "@workspace/shared/db/client"
import { getPlaylists } from "@workspace/shared/db/playlist-list"
import { playlistsQuerySchema } from "@workspace/shared/schemas/playlists"
import { getSessionUser } from "@/lib/session"

import { PlaylistsGrid } from "./playlists-grid"

export default async function PlaylistsPage() {
  const user = await getSessionUser()
  const first = await getPlaylists(
    getDb(),
    playlistsQuerySchema.parse({}),
    user?.id
  )

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-6">
      <PlaylistsGrid
        firstPlaylists={first.playlists}
        firstHasMore={first.hasMore}
      />
    </main>
  )
}
