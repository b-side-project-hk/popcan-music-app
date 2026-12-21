"use client"

import { useState } from "react"

import type { FeedItem, FeedResponse } from "@workspace/shared/types"
import { useSignInPopup } from "@/components/feedback-provider"
import { MediaGridMore } from "@/components/media-grid-more"
import { useText } from "@/components/text-provider"

import { FeedRow } from "./feed-row"

function keyOf(item: FeedItem): string {
  const target =
    item.type === "follow"
      ? item.followed.id
      : item.type === "playlist"
        ? item.playlist.id
        : `${item.media.type}-${item.media.id}`
  return `${item.type}-${item.user.id}-${target}`
}

// The list of what followed people did. It loads more on scroll.
function Feed({ first }: { first: FeedResponse }) {
  const text = useText().social
  const openSignInPopup = useSignInPopup()
  const [items, setItems] = useState(first.items)
  const [hasMore, setHasMore] = useState(first.hasMore)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)

  async function load() {
    const last = items.at(-1)
    if (!last) return
    setLoading(true)
    setFailed(false)
    try {
      const params = new URLSearchParams({ before: last.createdAt })
      const response = await fetch(`/api/me/feed?${params}`)
      // The session can end while the page is open.
      if (response.status === 401) openSignInPopup()
      if (!response.ok) throw new Error("Request failed")
      const data: FeedResponse = await response.json()
      setItems((current) => [...current, ...data.items])
      setHasMore(data.hasMore)
    } catch {
      setFailed(true)
    }
    setLoading(false)
  }

  if (items.length === 0) {
    return <p className="text-[14px] text-am-secondary-label">{text.empty}</p>
  }

  return (
    <>
      <ul>
        {items.map((item) => (
          <FeedRow key={keyOf(item)} item={item} />
        ))}
      </ul>

      <MediaGridMore
        hasMore={hasMore}
        loading={loading}
        failed={failed}
        onLoadMore={() => void load()}
        onRetry={() => void load()}
      />
    </>
  )
}

export { Feed }
