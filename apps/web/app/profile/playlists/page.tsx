import { CURRENT_USER, PLAYLISTS } from "@workspace/shared/mock-data"

import { PlaylistTabs } from "./playlist-tabs"

export default function ProfilePlaylistsPage() {
  const created = PLAYLISTS.filter(
    (playlist) => playlist.creator === CURRENT_USER.name
  )
  const saved = PLAYLISTS.filter(
    (playlist) => playlist.creator !== CURRENT_USER.name
  )

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-6">
      <PlaylistTabs created={created} saved={saved} />
    </main>
  )
}
