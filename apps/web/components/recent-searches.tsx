"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

import type { RecentSearchTarget } from "@workspace/shared/schemas/recent-searches"
import type {
  RecentSearch,
  RecentSearchesResponse,
} from "@workspace/shared/types"
import { Artwork } from "@/components/artwork"
import { MemberAvatar } from "@/components/member-avatar"
import { RollingTitle } from "@/components/rolling-title"
import { saveOpened } from "@/components/search-rows"
import { useText } from "@/components/text-provider"

const PATHS: Record<RecentSearch["type"], string> = {
  song: "/song",
  album: "/album",
  artist: "/artist",
  playlist: "/playlists",
}

function toTarget({ type, id }: RecentSearch): RecentSearchTarget {
  if (type === "song") return { songId: Number(id) }
  if (type === "album") return { albumId: Number(id) }
  if (type === "artist") return { artistId: Number(id) }
  return { playlistId: String(id) }
}

// Shown under the empty search box. It loads each time it opens.
function RecentSearches({ onSelect }: { onSelect: () => void }) {
  const text = useText().search
  const [items, setItems] = useState<RecentSearch[]>([])

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch("/api/me/recent-searches", {
          signal: controller.signal,
        })
        if (!response.ok) return
        const data = (await response.json()) as RecentSearchesResponse
        setItems(data.items)
      } catch {
        // The box works without this list.
      }
    }
    load()
    return () => controller.abort()
  }, [])

  if (items.length === 0) return null

  return (
    <section className="max-h-[70vh] overflow-y-auto rounded-lg bg-popover p-3 shadow-md ring-1 ring-foreground/10">
      <h2 className="pb-3 text-[15px] leading-none font-bold tracking-[-0.02em] text-am-label">
        {text.recent}
      </h2>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {items.map((item) => (
          <Link
            key={`${item.type}-${item.id}`}
            href={`${PATHS[item.type]}/${item.id}`}
            onClick={() => {
              saveOpened(toTarget(item))
              onSelect()
            }}
            className="group/title flex h-16 items-center gap-3 rounded-[10px] bg-am-fill px-3 hover:bg-accent"
          >
            {item.type === "artist" ? (
              <MemberAvatar
                name={item.title}
                imageUrl={item.imageUrl}
                className="size-[38px] text-[16px]"
              />
            ) : (
              <Artwork
                imageUrl={item.imageUrl}
                className="size-[38px] rounded-md"
              />
            )}
            <div className="min-w-0 flex-1">
              <RollingTitle className="text-[14px] leading-[18px] font-medium text-am-label">
                {item.title}
              </RollingTitle>
              <p className="truncate text-[13px] leading-[18px] text-am-secondary-label">
                {text[item.type]}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

export { RecentSearches }
