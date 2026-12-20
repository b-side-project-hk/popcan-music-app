import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import type { MockArtist } from "@workspace/shared/types"

import { CarouselRow } from "./carousel-row"

function ArtistCard({ name, initials, gradient }: MockArtist) {
  return (
    <div className="w-40 shrink-0">
      <Avatar className="size-40 shadow-lg">
        <AvatarFallback
          className="text-[28px] font-semibold text-white/90"
          style={{ backgroundImage: gradient }}
        >
          {initials}
        </AvatarFallback>
      </Avatar>
      <p className="truncate pt-2.5 text-[15px] leading-[19px] font-semibold text-am-label">
        {name}
      </p>
    </div>
  )
}

function ArtistRow({
  id,
  title,
  artists,
}: {
  id: string
  title: string
  artists: MockArtist[]
}) {
  return (
    <section aria-labelledby={`${id}-heading`}>
      <h2
        id={`${id}-heading`}
        className="pb-[18px] text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label"
      >
        {title}
      </h2>
      <CarouselRow>
        {artists.map((artist) => (
          <ArtistCard key={artist.name} {...artist} />
        ))}
      </CarouselRow>
    </section>
  )
}

export { ArtistRow }
