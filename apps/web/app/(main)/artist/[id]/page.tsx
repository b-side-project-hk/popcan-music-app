import { notFound } from "next/navigation"
import { Share } from "lucide-react"

import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import { getArtistById } from "@workspace/shared/mock-data"
import { PlayButton } from "@/components/play-button"

import { ArtistRow } from "../../artist-row"

import { RoleFilter } from "./role-filter"

export default async function ArtistPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const artist = getArtistById(id)

  if (!artist) {
    notFound()
  }

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-8">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-start">
        <Avatar className="size-[230px] shrink-0 shadow-[0_8px_24px_rgba(0,0,0,0.16)]">
          <AvatarFallback
            className="text-[64px] font-semibold text-white/90"
            style={{ backgroundImage: artist.gradient }}
          >
            {artist.initials}
          </AvatarFallback>
        </Avatar>

        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <h1 className="text-[44px] leading-[1.05] font-bold tracking-[-0.02em] text-am-label sm:text-[56px]">
            {artist.name}
          </h1>

          <p className="max-w-xl text-[15px] leading-[1.55] text-am-secondary-label">{artist.description}</p>

          <div className="flex items-center gap-3">
            <PlayButton />

            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Share"
              className="size-12 shrink-0 rounded-full text-am-label/70 hover:bg-black/[0.06] hover:text-am-label"
            >
              <Share className="size-[18px]" strokeWidth={2} />
            </Button>
          </div>
        </div>
      </div>

      <div className="pt-6">
        <RoleFilter roles={artist.roles} />
      </div>

      <div className="pt-10">
        <ArtistRow id="crossover-with" title="Crossover with" artists={artist.crossoverArtists} />
      </div>
    </main>
  )
}
