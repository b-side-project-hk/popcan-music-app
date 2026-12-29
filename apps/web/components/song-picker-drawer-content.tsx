"use client"

import { useEffect, useState, type ReactNode } from "react"

import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group"
import { Artwork } from "@/components/artwork"
import { PickerDrawerContent } from "@/components/picker-drawer-content"
import { SEARCH_DELAY_MS } from "@/components/picker-list"
import { RollingTitle } from "@/components/rolling-title"
import {
  loadPickerItems,
  PICKER_TABS,
  type PickerItem,
  type PickerTab,
} from "@/components/song-picker-items"
import { useText } from "@/components/text-provider"

function SongPickerDrawerContent({
  title,
  leading,
  action,
  footer,
  songsOnly = false,
}: {
  title: string
  leading?: ReactNode
  action: (item: PickerItem) => ReactNode
  footer?: ReactNode
  songsOnly?: boolean
}) {
  const text = useText().media
  const [query, setQuery] = useState("")
  const [tab, setTab] = useState<PickerTab | null>(null)
  // items is null when the request failed.
  const [result, setResult] = useState<{
    key: string
    items: PickerItem[] | null
  } | null>(null)

  const term = query.trim()
  const key = JSON.stringify([term, tab])
  const loading = result?.key !== key
  const failed = !loading && result?.items === null
  const tabLabels: Record<PickerTab, string> = {
    new: text.newSongs,
    popular: text.popularSongs,
  }

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(
      async () => {
        const items = await loadPickerItems(
          term,
          tab,
          songsOnly,
          controller.signal
        ).catch(() => null)
        if (!controller.signal.aborted) setResult({ key, items })
      },
      term ? SEARCH_DELAY_MS : 0
    )
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [key, term, tab, songsOnly])

  return (
    <PickerDrawerContent
      title={title}
      leading={leading}
      items={loading ? [] : (result?.items ?? [])}
      getKey={(item) => `${item.type}-${item.id}`}
      query={query}
      onQueryChange={setQuery}
      emptyMessage={
        loading ? text.loading : failed ? text.loadFailed : text.noSongs
      }
      footer={footer}
      filters={
        <ToggleGroup
          value={tab ? [tab] : []}
          onValueChange={(value) =>
            setTab((value[0] as PickerTab | undefined) ?? null)
          }
          className="flex flex-wrap gap-2 px-8 py-4"
        >
          {PICKER_TABS.map((name) => (
            <ToggleGroupItem key={name} value={name}>
              {tabLabels[name]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      }
      renderItem={(item) => (
        // The whole row is the click area, so its button ignores the mouse.
        <div
          className="group/title flex cursor-pointer items-center gap-3 rounded-[8px] px-3 py-2.5 transition-colors select-none hover:bg-black/[0.045] [&_button]:pointer-events-none"
          onClick={(event) => {
            if ((event.target as Element).closest("button")) return
            event.currentTarget.querySelector("button")?.click()
          }}
        >
          <Artwork imageUrl={item.imageUrl} className="size-12 rounded-[8px]" />
          <div className="min-w-0 flex-1">
            <RollingTitle className="text-[14px] leading-[18px] font-semibold text-am-label">
              {item.title}
            </RollingTitle>
            <p className="truncate text-[13px] leading-[16px] text-am-secondary-label">
              {item.artist}
            </p>
          </div>
          {action(item)}
        </div>
      )}
    />
  )
}

export { SongPickerDrawerContent }
