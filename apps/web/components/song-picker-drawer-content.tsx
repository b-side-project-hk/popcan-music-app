"use client"

import {
  useState,
  type ReactElement,
  type ReactNode,
  type SVGProps,
} from "react"

import { NEW_HITS, POPULAR_HITS } from "@workspace/shared/mock-data"
import type { MockSong } from "@workspace/shared/types"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group"
import { BurstToggleButton } from "@/components/burst-toggle-button"
import { PickerDrawerContent } from "@/components/picker-drawer-content"

const TABS = ["New songs", "Popular songs"] as const
type Tab = (typeof TABS)[number]

const SONGS_BY_TAB: Record<Tab, MockSong[]> = {
  "New songs": NEW_HITS,
  "Popular songs": POPULAR_HITS,
}

function SongPickerDrawerContent({
  title,
  leading,
  icon,
  fillOnActive,
  getToggleLabels,
  action,
  footer,
}: {
  title: string
  leading?: ReactNode
  icon?: ReactElement<SVGProps<SVGSVGElement>>
  fillOnActive?: boolean
  getToggleLabels?: (song: MockSong) => {
    activeLabel: string
    inactiveLabel: string
  }
  action?: (song: MockSong) => ReactNode
  footer?: ReactNode
}) {
  const [selectedTab, setSelectedTab] = useState<Tab | null>(null)

  const activeTabs = selectedTab ? [selectedTab] : TABS
  const songsById = new Map<string, MockSong>()
  for (const tab of activeTabs) {
    for (const song of SONGS_BY_TAB[tab]) {
      songsById.set(`${song.title}-${song.artist}`, song)
    }
  }
  const songs = Array.from(songsById.values())

  return (
    <PickerDrawerContent
      title={title}
      leading={leading}
      items={songs}
      getKey={(song) => `${song.title}-${song.artist}`}
      matchesQuery={(song, q) =>
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q)
      }
      emptyMessage="No songs found."
      footer={footer}
      filters={
        <ToggleGroup
          value={selectedTab ? [selectedTab] : []}
          onValueChange={(value) =>
            setSelectedTab((value[0] as Tab | undefined) ?? null)
          }
          className="flex flex-wrap gap-2 px-8 py-4"
        >
          {TABS.map((tab) => (
            <ToggleGroupItem key={tab} value={tab}>
              {tab}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      }
      renderItem={(song) => (
        <div className="flex items-center gap-3 rounded-[8px] px-3 py-2.5 transition-colors hover:bg-black/[0.045]">
          <div
            className="size-12 shrink-0 rounded-[8px]"
            style={{ backgroundImage: song.gradient }}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] leading-[18px] font-semibold text-am-label">
              {song.title}
            </p>
            <p className="truncate text-[13px] leading-[16px] text-am-secondary-label">
              {song.artist}
            </p>
          </div>
          {action ? (
            action(song)
          ) : icon && getToggleLabels ? (
            <BurstToggleButton
              icon={icon}
              activeLabel={getToggleLabels(song).activeLabel}
              inactiveLabel={getToggleLabels(song).inactiveLabel}
              fillOnActive={fillOnActive}
              size="sm"
              variant="ghost"
              className="text-am-label/70 hover:bg-black/[0.06] hover:text-am-label"
            />
          ) : null}
        </div>
      )}
    />
  )
}

export { SongPickerDrawerContent }
