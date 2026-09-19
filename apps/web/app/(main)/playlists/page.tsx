import { PLAYLISTS } from "@workspace/shared/mock-data"

import { PlaylistsGrid } from "./playlists-grid"

export default function PlaylistsPage() {
  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-6">
      <PlaylistsGrid playlists={PLAYLISTS} />
    </main>
  )
}
