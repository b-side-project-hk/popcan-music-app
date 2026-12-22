"use client"

import { useState } from "react"

import { MY_PLAYLIST_TYPES } from "@workspace/shared/schemas/playlists"
import type { MyPlaylist } from "@workspace/shared/types"
import {
  PlaylistViewToggle,
  type ViewMode,
} from "@/components/playlist-view-toggle"
import { TabBar } from "@/components/tab-bar"
import { useText } from "@/components/text-provider"

import { MyPlaylistList } from "./my-playlist-list"

type Tab = (typeof MY_PLAYLIST_TYPES)[number]

function PlaylistTabs({
  created,
  saved,
}: {
  created: MyPlaylist[]
  saved: MyPlaylist[]
}) {
  const text = useText()
  const [activeTab, setActiveTab] = useState<Tab>("created")
  const [viewMode, setViewMode] = useState<ViewMode>("card")
  const labels = text.playlists.tabs

  return (
    <>
      <div className="flex items-center justify-between pb-4">
        <h1 className="text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">
          {text.profileSidebar.playlists}
        </h1>
        <PlaylistViewToggle value={viewMode} onChange={setViewMode} />
      </div>

      <TabBar
        tabs={MY_PLAYLIST_TYPES.map((tab) => labels[tab])}
        activeTab={labels[activeTab]}
        onChange={(label) =>
          setActiveTab(MY_PLAYLIST_TYPES.find((tab) => labels[tab] === label)!)
        }
      />

      <MyPlaylistList
        key={activeTab}
        type={activeTab}
        first={activeTab === "created" ? created : saved}
        viewMode={viewMode}
      />
    </>
  )
}

export { PlaylistTabs }
