import { notFound } from "next/navigation"
import { ListPlus, Play, Share, Star } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

import { Credits } from "./credits"
import { FavoriteButton } from "./favorite-button"
import { getSongById } from "./songs"

export default async function SongPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const song = getSongById(id)

  if (!song) {
    notFound()
  }

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-8">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
        <div
          className="relative aspect-square w-full max-w-[230px] shrink-0 overflow-hidden rounded-[14px] shadow-[0_8px_24px_rgba(0,0,0,0.16)]"
          style={{ backgroundImage: song.gradient }}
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

        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <h1 className="text-[44px] leading-[1.05] font-bold tracking-[-0.02em] text-am-label sm:text-[56px]">
            {song.title}
          </h1>

          <p className="flex flex-wrap items-center gap-x-2 text-[18px] text-am-secondary-label sm:text-[20px]">
            <span className="font-medium text-am-label">{song.artist}</span>
            <span aria-hidden="true">·</span>
            <span>{song.releaseDate}</span>
          </p>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <Star className="size-7 shrink-0 text-am-red" fill="currentColor" strokeWidth={0} />
              <div className="flex flex-col">
                <div className="flex items-baseline gap-1">
                  <span className="text-[26px] leading-none font-bold text-am-label">
                    {song.rating.toFixed(1)}
                  </span>
                  <span className="text-[14px] font-medium text-am-secondary-label">/5</span>
                </div>
                <span className="pt-0.5 text-[13px] text-am-secondary-label">
                  {song.ratingCount} Ratings
                </span>
              </div>
            </div>

            <FavoriteButton />
          </div>

          <div className="flex items-center gap-3">
            <Button
              type="button"
              className="h-12 w-fit gap-2 rounded-full bg-am-fill px-7 text-[16px] font-semibold text-am-red hover:bg-am-fill/70"
            >
              <Play className="size-[18px]" fill="currentColor" strokeWidth={0} />
              Play
            </Button>

            <Button
              type="button"
              className="h-12 w-fit gap-2 rounded-full bg-am-label px-6 text-[16px] font-semibold text-white hover:bg-am-label/85"
            >
              <ListPlus className="size-[18px]" strokeWidth={2.2} />
              Add to list
            </Button>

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

      <Credits credits={song.credits} />
    </main>
  )
}
