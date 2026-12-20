import { cookies } from "next/headers"
import { notFound } from "next/navigation"

import { getArtist } from "@workspace/shared/db/artist"
import { getDb } from "@workspace/shared/db/client"
import { getLanguage, getText, LANGUAGE_COOKIE } from "@workspace/shared/i18n"
import { parseArtistId } from "@workspace/shared/schemas/artists"
import { PlayButton } from "@/components/play-button"
import { ProfileHero } from "@/components/profile-hero"
import { ShareButton } from "@/components/share-button"

import { ArtistRow } from "../../artist-row"

import { RoleFilter } from "./role-filter"

export default async function ArtistPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const artistId = parseArtistId(id)
  const artist = artistId === null ? null : await getArtist(getDb(), artistId)

  if (!artist) {
    notFound()
  }

  const cookieStore = await cookies()
  const text = getText(
    getLanguage(cookieStore.get(LANGUAGE_COOKIE)?.value)
  ).artist

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-8">
      <ProfileHero
        name={artist.name}
        imageUrl={artist.imageUrl}
        description={artist.description ?? ""}
      >
        <PlayButton
          title=""
          artist={artist.name}
          spotifyUrl={artist.spotifyUrl}
          appleMusicUrl={artist.appleMusicUrl}
        />
        <ShareButton />
      </ProfileHero>

      <div className="pt-6">
        <RoleFilter roles={artist.roles} />
      </div>

      {artist.crossoverArtists.length > 0 ? (
        <div className="pt-10">
          <ArtistRow
            id="crossover-with"
            title={text.crossoverWith}
            artists={artist.crossoverArtists}
          />
        </div>
      ) : null}
    </main>
  )
}
