import { getDb } from "@workspace/shared/db/client"
import { getMyPlaylists } from "@workspace/shared/db/playlist-list"
import { myPlaylistsQuerySchema } from "@workspace/shared/schemas/playlists"
import { getSessionUser } from "@/lib/session"

import { PlaylistTabs } from "./playlist-tabs"

export default async function ProfilePlaylistsPage() {
  // The layout redirects signed-out users.
  const user = await getSessionUser()
  if (!user) return null
  const db = getDb()
  const [created, saved] = await Promise.all([
    getMyPlaylists(db, user.id, myPlaylistsQuerySchema.parse({})),
    getMyPlaylists(
      db,
      user.id,
      myPlaylistsQuerySchema.parse({ type: "saved" })
    ),
  ])

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-6">
      <PlaylistTabs created={created} saved={saved} />
    </main>
  )
}
