"use client"

import { Play } from "lucide-react"

import { useText } from "@/components/text-provider"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"

const SPOTIFY_SEARCH_URL = "https://open.spotify.com/search/"
const APPLE_MUSIC_SEARCH_URL = "https://music.apple.com/hk/search?term="

function PlayButton({
  title,
  artist,
  spotifyUrl,
  appleMusicUrl,
}: {
  title: string
  artist: string
  spotifyUrl: string | null
  appleMusicUrl: string | null
}) {
  const text = useText().song
  const words = encodeURIComponent(`${title} ${artist}`.trim())

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            className="h-12 w-fit gap-2 rounded-full bg-am-fill px-7 text-[16px] font-semibold text-am-cyan hover:bg-am-fill/70"
          >
            <Play className="size-[18px]" fill="currentColor" strokeWidth={0} />
            {text.play}
          </Button>
        }
      />
      <DropdownMenuContent align="start" className="w-52">
        <DropdownMenuItem
          className="py-1.5"
          render={
            <a
              href={spotifyUrl ?? `${SPOTIFY_SEARCH_URL}${words}`}
              target="_blank"
              rel="noopener noreferrer"
            />
          }
        >
          {text.playWithSpotify}
        </DropdownMenuItem>
        <DropdownMenuItem
          className="py-1.5"
          render={
            <a
              href={appleMusicUrl ?? `${APPLE_MUSIC_SEARCH_URL}${words}`}
              target="_blank"
              rel="noopener noreferrer"
            />
          }
        >
          {text.playWithAppleMusic}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { PlayButton }
