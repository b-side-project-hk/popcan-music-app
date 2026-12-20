"use client"

import { useState } from "react"

import type { Playlist } from "@workspace/shared/types"
import {
  PLAYLIST_SORT_OPTIONS,
  PlaylistCollection,
} from "@/components/playlist-collection"
import {
  PlaylistViewToggle,
  type ViewMode,
} from "@/components/playlist-view-toggle"
import { SortByButton } from "@/components/sort-by-button"
import { TabBar } from "@/components/tab-bar"

const TABS = ["Created", "Saved"] as const
type Tab = (typeof TABS)[number]

const EMPTY_MESSAGE: Record<Tab, string> = {
  Created: "You haven't created any playlists yet.",
  Saved: "You haven't saved any playlists yet.",
}

function PlaylistTabs({
  created,
  saved,
}: {
  created: Playlist[]
  saved: Playlist[]
}) {
  const [activeTab, setActiveTab] = useState<Tab>("Created")
  const [viewMode, setViewMode] = useState<ViewMode>("card")
  const playlists = activeTab === "Created" ? created : saved

  return (
    <>
      <div className="flex items-center justify-between pb-4">
        <h1 className="text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">
          Playlists
        </h1>
        <PlaylistViewToggle value={viewMode} onChange={setViewMode} />
      </div>

      <TabBar tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />

      <div className="sticky top-[62px] z-30 flex items-center justify-end pt-3 pb-[18px]">
        <SortByButton options={PLAYLIST_SORT_OPTIONS} onSelect={() => {}} />
      </div>

      {playlists.length === 0 ? (
        <p className="text-[14px] text-am-secondary-label">
          {EMPTY_MESSAGE[activeTab]}
        </p>
      ) : (
        <PlaylistCollection
          playlists={playlists}
          viewMode={viewMode}
          showSaveButton={false}
          showAddButton={activeTab === "Created"}
          canEdit={activeTab === "Created"}
        />
      )}
    </>
  )
}

export { PlaylistTabs }
