import { notFound } from "next/navigation"

import { getArtistById } from "@workspace/shared/mock-data"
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
  const artist = getArtistById(id)

  if (!artist) {
    notFound()
  }

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-8">
      <ProfileHero
        name={artist.name}
        initials={artist.initials}
        gradient={artist.gradient}
        description={artist.description}
      >
        <PlayButton />
        <ShareButton />
      </ProfileHero>

      <div className="pt-6">
        <RoleFilter roles={artist.roles} />
      </div>

      <div className="pt-10">
        <ArtistRow
          id="crossover-with"
          title="Crossover with"
          artists={artist.crossoverArtists}
        />
      </div>
    </main>
  )
}
