"use client"

import { useState, type ReactElement, type SVGProps } from "react"
import { Search, X } from "lucide-react"

import { NEW_HITS, POPULAR_HITS } from "@workspace/shared/mock-data"
import type { MockSong } from "@workspace/shared/types"
import { DialogClose, DialogContent, DialogTitle } from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { ToggleGroup, ToggleGroupItem } from "@workspace/ui/components/toggle-group"
import { BurstToggleButton } from "@/components/burst-toggle-button"

const TABS = ["New songs", "Popular songs"] as const
type Tab = (typeof TABS)[number]

const SONGS_BY_TAB: Record<Tab, MockSong[]> = {
  "New songs": NEW_HITS,
  "Popular songs": POPULAR_HITS,
}

function SongPickerDrawerContent({
  title,
  icon,
  fillOnActive,
  getToggleLabels,
}: {
  title: string
  icon: ReactElement<SVGProps<SVGSVGElement>>
  fillOnActive: boolean
  getToggleLabels: (song: MockSong) => { activeLabel: string; inactiveLabel: string }
}) {
  const [selectedTab, setSelectedTab] = useState<Tab | null>(null)
  const [query, setQuery] = useState("")

  const activeTabs = selectedTab ? [selectedTab] : TABS
  const songsById = new Map<string, MockSong>()
  for (const tab of activeTabs) {
    for (const song of SONGS_BY_TAB[tab]) {
      songsById.set(`${song.title}-${song.artist}`, song)
    }
  }

  const q = query.trim().toLowerCase()
  const songs = Array.from(songsById.values()).filter(
    (song) => !q || song.title.toLowerCase().includes(q) || song.artist.toLowerCase().includes(q),
  )

  return (
    <DialogContent side="right">
      <div className="flex items-center justify-between px-8 pt-6 pb-3">
        <DialogTitle className="text-[20px] text-am-label">{title}</DialogTitle>
        <DialogClose
          render={
            <button
              type="button"
              aria-label="Close"
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-am-label transition-colors hover:bg-black/[0.045]"
            />
          }
        >
          <X className="size-[18px]" strokeWidth={1.9} />
        </DialogClose>
      </div>

      <div className="px-8">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-am-secondary-label"
            strokeWidth={2.2}
          />
          <Input
            value={query}
            onValueChange={setQuery}
            placeholder="Search"
            aria-label="Search"
            className="h-11 rounded-full border-none bg-am-fill pl-10 pr-4 text-[14px] text-am-label shadow-none placeholder:text-am-secondary-label focus-visible:ring-0"
          />
        </div>
      </div>

      <ToggleGroup
        value={selectedTab ? [selectedTab] : []}
        onValueChange={(value) => setSelectedTab((value[0] as Tab | undefined) ?? null)}
        className="flex flex-wrap gap-2 px-8 py-4"
      >
        {TABS.map((tab) => (
          <ToggleGroupItem key={tab} value={tab}>
            {tab}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <ul className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        {songs.length === 0 ? (
          <li className="px-3 py-6 text-[14px] text-am-secondary-label">No songs found.</li>
        ) : (
          songs.map((song) => {
            const { activeLabel, inactiveLabel } = getToggleLabels(song)
            return (
              <li key={`${song.title}-${song.artist}`}>
                <div className="flex items-center gap-3 rounded-[8px] px-3 py-2.5 transition-colors hover:bg-black/[0.045]">
                  <div
                    className="size-12 shrink-0 rounded-[8px]"
                    style={{ backgroundImage: song.gradient }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] leading-[18px] font-semibold text-am-label">{song.title}</p>
                    <p className="truncate text-[13px] leading-[16px] text-am-secondary-label">{song.artist}</p>
                  </div>
                  <BurstToggleButton
                    icon={icon}
                    activeLabel={activeLabel}
                    inactiveLabel={inactiveLabel}
                    fillOnActive={fillOnActive}
                    size="sm"
                    variant="ghost"
                    className="text-am-label/70 hover:bg-black/[0.06] hover:text-am-label"
                  />
                </div>
              </li>
            )
          })
        )}
      </ul>
    </DialogContent>
  )
}

export { SongPickerDrawerContent }
