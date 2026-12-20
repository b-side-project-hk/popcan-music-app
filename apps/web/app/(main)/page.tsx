import { cookies } from "next/headers"

import { getPopularArtists } from "@workspace/shared/db/artists"
import { getDb } from "@workspace/shared/db/client"
import { getSongs } from "@workspace/shared/db/songs"
import { getLanguage, getText, LANGUAGE_COOKIE } from "@workspace/shared/i18n"
import { songsQuerySchema } from "@workspace/shared/schemas/songs"

import { ArtistRow } from "./artist-row"
import { SongRow } from "./song-row"

export default async function Page() {
  const cookieStore = await cookies()
  const text = getText(
    getLanguage(cookieStore.get(LANGUAGE_COOKIE)?.value)
  ).home
  const db = getDb()
  const [newHits, popularArtists, popularHits] = await Promise.all([
    getSongs(db, songsQuerySchema.parse({ new: "true", sort: "newest" })),
    getPopularArtists(db),
    getSongs(db, songsQuerySchema.parse({})),
  ])

  return (
    <main className="flex min-w-0 flex-1 flex-col gap-8 px-5 py-6">
      <SongRow id="new-hits" title={text.newHits} songs={newHits.songs} />
      <ArtistRow
        id="popular-artists"
        title={text.popularArtists}
        artists={popularArtists.artists}
      />
      <SongRow
        id="popular-hits"
        title={text.popularHits}
        songs={popularHits.songs}
      />
    </main>
  )
}
