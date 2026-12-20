import {
  NEW_HITS,
  POPULAR_ARTISTS,
  POPULAR_HITS,
} from "@workspace/shared/mock-data"

import { ArtistRow } from "./artist-row"
import { SongRow } from "./song-row"

export default function Page() {
  return (
    <main className="flex min-w-0 flex-1 flex-col gap-8 px-5 py-6">
      <SongRow id="new-hits" title="New Hits" songs={NEW_HITS} />
      <ArtistRow
        id="popular-artists"
        title="Popular Artists"
        artists={POPULAR_ARTISTS}
      />
      <SongRow id="popular-hits" title="Popular Hits" songs={POPULAR_HITS} />
    </main>
  )
}
