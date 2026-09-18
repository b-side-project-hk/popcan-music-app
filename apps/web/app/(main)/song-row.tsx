import type { MockSong } from "@workspace/shared/types"

import { CarouselRow } from "./carousel-row"

function SongCard({ title, artist, gradient }: MockSong) {
  return (
    <div className="w-40 shrink-0">
      <div
        className="relative aspect-square overflow-hidden rounded-2xl shadow-lg"
        style={{ backgroundImage: gradient }}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(120% 90% at 68% 18%, rgba(255,255,255,0.30), transparent 55%), radial-gradient(90% 80% at 18% 92%, rgba(0,0,0,0.4), transparent 60%)",
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.14)_1px,transparent_0)] bg-[length:7px_7px] opacity-30" />
      </div>
      <div className="pt-2.5">
        <p className="truncate text-[15px] leading-[19px] font-semibold text-am-label">{title}</p>
        <p className="truncate text-[14px] leading-[18px] text-am-secondary-label">{artist}</p>
      </div>
    </div>
  )
}

function SongRow({ id, title, songs }: { id: string; title: string; songs: MockSong[] }) {
  return (
    <section aria-labelledby={`${id}-heading`}>
      <h2
        id={`${id}-heading`}
        className="pb-[18px] text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label"
      >
        {title}
      </h2>
      <CarouselRow>
        {songs.map((song) => (
          <SongCard key={song.title} {...song} />
        ))}
      </CarouselRow>
    </section>
  )
}

export { SongRow }
