"use client"

import { useRef, useState } from "react"
import { usePathname } from "next/navigation"

import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogTrigger } from "@workspace/ui/components/dialog"
import { CreatePlaylistDrawerContent } from "@/components/create-playlist-drawer-content"
import { useText } from "@/components/text-provider"
import type { WriteReviewHandle } from "@/components/write-review-drawer-content"

import { AddDrawerContent } from "./add-drawer-content"
import { FollowMemberDrawerContent } from "./community/follow-member-drawer-content"
import { LikedSongsDrawerContent } from "./liked-songs/liked-songs-drawer-content"
import { ListenedSongsDrawerContent } from "./listened-songs/listened-songs-drawer-content"
import { SelectSongDrawerContent } from "./reviews/select-song-drawer-content"

function AddIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        width="14"
        height="14"
        x="8"
        y="8"
        rx="3"
        ry="3"
        fill="currentColor"
      />
      <line
        x1="15"
        x2="15"
        y1="12"
        y2="18"
        className="stroke-am-red"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <line
        x1="12"
        x2="18"
        y1="15"
        y2="15"
        className="stroke-am-red"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  )
}

function AddButton() {
  const text = useText().media
  const pathname = usePathname()
  const [instanceKey, setInstanceKey] = useState(0)
  const [open, setOpen] = useState(false)
  // Set while the write review panel is open. It saves a draft before closing.
  const writeReviewRef = useRef<WriteReviewHandle>(null)
  const isLikedSongs = pathname.startsWith("/profile/liked-songs")
  const isListenedSongs = pathname.startsWith("/profile/listened-songs")
  const isCommunity = pathname.startsWith("/profile/community")
  const isReviews = pathname.startsWith("/profile/reviews")
  const isPlaylists = pathname.startsWith("/profile/playlists")

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && writeReviewRef.current) {
          writeReviewRef.current.requestClose()
        } else {
          setOpen(next)
        }
      }}
      onOpenChangeComplete={(open) => !open && setInstanceKey((key) => key + 1)}
    >
      <DialogTrigger
        render={
          <Button
            type="button"
            aria-label={text.add}
            className="h-12 w-fit gap-2 rounded-full bg-am-red px-6 text-[16px] font-semibold text-white shadow-lg hover:bg-am-red/90 lg:fixed lg:right-6 lg:bottom-6 lg:z-40"
          />
        }
      >
        <AddIcon />
        {text.add}
      </DialogTrigger>
      {isLikedSongs ? (
        <LikedSongsDrawerContent key={instanceKey} />
      ) : isListenedSongs ? (
        <ListenedSongsDrawerContent key={instanceKey} />
      ) : isCommunity ? (
        <FollowMemberDrawerContent key={instanceKey} />
      ) : isReviews ? (
        <SelectSongDrawerContent
          key={instanceKey}
          writeReviewRef={writeReviewRef}
          onClose={() => setOpen(false)}
        />
      ) : isPlaylists ? (
        <CreatePlaylistDrawerContent
          key={instanceKey}
          onClose={() => setOpen(false)}
        />
      ) : (
        <AddDrawerContent key={instanceKey} />
      )}
    </Dialog>
  )
}

export { AddButton }
