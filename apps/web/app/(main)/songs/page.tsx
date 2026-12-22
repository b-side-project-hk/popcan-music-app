import { getDb } from "@workspace/shared/db/client"
import { getSongs } from "@workspace/shared/db/songs"
import { songsQuerySchema } from "@workspace/shared/schemas/songs"

import { SongsGrid } from "./songs-grid"

export default async function SongsPage() {
  const first = await getSongs(getDb(), songsQuerySchema.parse({}))

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-6">
      <SongsGrid firstSongs={first.songs} firstHasMore={first.hasMore} />
    </main>
  )
}
