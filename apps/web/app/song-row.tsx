import { CarouselRow } from "./carousel-row"

type MockSong = {
  title: string
  artist: string
  gradient: string
}

const NEW_HITS: MockSong[] = [
  { title: "Midnight Glow", artist: "Nova Ray", gradient: "linear-gradient(155deg, #3a1f7a 0%, #0a0f2e 100%)" },
  { title: "Electric Bloom", artist: "Kai Sutton", gradient: "linear-gradient(155deg, #ff8a3d 0%, #e04a1b 100%)" },
  { title: "Neon Tide", artist: "Wren Ashby", gradient: "linear-gradient(155deg, #0ea5e9 0%, #082f49 100%)" },
  { title: "Golden Hour", artist: "Marlowe", gradient: "linear-gradient(155deg, #f59e0b 0%, #7c2d12 100%)" },
  { title: "Static Heart", artist: "Juno Vale", gradient: "linear-gradient(155deg, #d946ef 0%, #4a044e 100%)" },
  { title: "Afterglow", artist: "Reeve Landry", gradient: "linear-gradient(155deg, #22c55e 0%, #052e16 100%)" },
  { title: "Paper Moon", artist: "Ivy Solene", gradient: "linear-gradient(155deg, #38bdf8 0%, #0c4a6e 100%)" },
  { title: "Halfway Home", artist: "Dax Rowen", gradient: "linear-gradient(155deg, #fbbf24 0%, #78350f 100%)" },
  { title: "Undertow", artist: "Faye Winters", gradient: "linear-gradient(155deg, #f43f5e 0%, #4c0519 100%)" },
]

const POPULAR_HITS: MockSong[] = [
  { title: "City Lights", artist: "Sable Cole", gradient: "linear-gradient(155deg, #ef4444 0%, #450a0a 100%)" },
  { title: "Runaway", artist: "Theo Marsh", gradient: "linear-gradient(155deg, #6366f1 0%, #1e1b4b 100%)" },
  { title: "Velvet Sky", artist: "Ivy Solene", gradient: "linear-gradient(155deg, #ec4899 0%, #500724 100%)" },
  { title: "Paper Planes (Remix)", artist: "Dax Rowen", gradient: "linear-gradient(155deg, #14b8a6 0%, #042f2e 100%)" },
  { title: "Slow Burn", artist: "Faye Winters", gradient: "linear-gradient(155deg, #a855f7 0%, #2e1065 100%)" },
  { title: "Wildfire", artist: "Rocco James", gradient: "linear-gradient(155deg, #f97316 0%, #431407 100%)" },
  { title: "Glass Heart", artist: "Nova Ray", gradient: "linear-gradient(155deg, #06b6d4 0%, #083344 100%)" },
  { title: "Lost & Found", artist: "Wren Ashby", gradient: "linear-gradient(155deg, #84cc16 0%, #1a2e05 100%)" },
  { title: "Better Days", artist: "Marlowe", gradient: "linear-gradient(155deg, #eab308 0%, #713f12 100%)" },
]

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

export { SongRow, NEW_HITS, POPULAR_HITS }
