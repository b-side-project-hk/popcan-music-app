import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"

import { CarouselRow } from "./carousel-row"

type MockArtist = {
  name: string
  initials: string
  gradient: string
}

const POPULAR_ARTISTS: MockArtist[] = [
  { name: "Nova Ray", initials: "NR", gradient: "linear-gradient(150deg, #7c3aed, #2e1065)" },
  { name: "Kai Sutton", initials: "KS", gradient: "linear-gradient(150deg, #fb923c, #7c2d12)" },
  { name: "Wren Ashby", initials: "WA", gradient: "linear-gradient(150deg, #38bdf8, #0c4a6e)" },
  { name: "Marlowe", initials: "M", gradient: "linear-gradient(150deg, #fbbf24, #78350f)" },
  { name: "Sable Cole", initials: "SC", gradient: "linear-gradient(150deg, #f87171, #450a0a)" },
  { name: "Theo Marsh", initials: "TM", gradient: "linear-gradient(150deg, #818cf8, #1e1b4b)" },
  { name: "Ivy Solene", initials: "IS", gradient: "linear-gradient(150deg, #f472b6, #500724)" },
  { name: "Dax Rowen", initials: "DR", gradient: "linear-gradient(150deg, #34d399, #064e3b)" },
  { name: "Faye Winters", initials: "FW", gradient: "linear-gradient(150deg, #a3e635, #1a2e05)" },
  { name: "Rocco James", initials: "RJ", gradient: "linear-gradient(150deg, #fb7185, #4c0519)" },
  { name: "Juno Vale", initials: "JV", gradient: "linear-gradient(150deg, #c084fc, #3b0764)" },
]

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
      <p className="truncate pt-2.5 text-[15px] leading-[19px] font-semibold text-am-label">{name}</p>
    </div>
  )
}

function ArtistRow({ id, title, artists }: { id: string; title: string; artists: MockArtist[] }) {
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

export { ArtistRow, POPULAR_ARTISTS }
