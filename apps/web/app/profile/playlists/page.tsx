import { PLAYLISTS } from "@workspace/shared/mock-data"

import { PlaylistTabs } from "./playlist-tabs"

const CURRENT_USER = "Sunny Wong"

export default function ProfilePlaylistsPage() {
  const created = PLAYLISTS.filter((playlist) => playlist.creator === CURRENT_USER)
  const saved = PLAYLISTS.filter((playlist) => playlist.creator !== CURRENT_USER)

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-6">
      <PlaylistTabs created={created} saved={saved} />
    </main>
  )
}
