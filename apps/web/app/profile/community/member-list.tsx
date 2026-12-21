"use client"

import { useEffect, useEffectEvent, useState } from "react"
import { useRouter } from "next/navigation"

import { MEMBERS_PAGE_SIZE } from "@workspace/shared/schemas/community"
import type { UserRef } from "@workspace/shared/types"
import { useSignInPopup, useToast } from "@/components/feedback-provider"
import { MediaGridMore } from "@/components/media-grid-more"
import { useText } from "@/components/text-provider"

// The follow panel sends this, so the "Following" list behind it loads again.
const FOLLOWS_CHANGED_EVENT = "follows-changed"

type Member = UserRef & { isFollowing?: boolean }

type MemberControls = {
  // Takes the member out right away, and puts them back if the request fails.
  remove: (send: () => Promise<Response>) => void
  setFollowing: (isFollowing: boolean) => void
}

// A list of members that loads more on scroll.
function MemberList({
  url,
  first,
  suggested = false,
  reloadsOnFollow = false,
  emptyMessage,
  listClassName,
  renderMember,
}: {
  // The endpoint, with a query string. The page number is added.
  url: string
  // The first page, when the server already read it.
  first?: { users: Member[]; hasMore: boolean }
  // Suggestions leave out followed members.
  suggested?: boolean
  reloadsOnFollow?: boolean
  emptyMessage: string
  listClassName?: string
  renderMember: (
    member: Member,
    index: number,
    controls: MemberControls
  ) => React.ReactNode
}) {
  const router = useRouter()
  const openSignInPopup = useSignInPopup()
  const showToast = useToast()
  const text = useText().song
  const [members, setMembers] = useState(first?.users ?? [])
  const [hasMore, setHasMore] = useState(first?.hasMore ?? true)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const [saving, setSaving] = useState(0)
  // Set when a page had nothing new, because the order changed.
  const [skipTo, setSkipTo] = useState<number | null>(null)
  // The load in progress.
  const [request, setRequest] = useState<AbortController | null>(null)

  async function load() {
    const controller = new AbortController()
    setRequest(controller)
    setLoading(true)
    setFailed(false)
    // Counted from what the server still lists, so removals skip nobody.
    const listed = members.filter((m) => !suggested || !m.isFollowing)
    const page = skipTo ?? Math.floor(listed.length / MEMBERS_PAGE_SIZE) + 1
    try {
      const response = await fetch(`${url}&page=${page}`, {
        signal: controller.signal,
      })
      if (!response.ok) throw new Error("Request failed")
      const data: { users: Member[]; hasMore: boolean } = await response.json()
      if (controller.signal.aborted) return
      const shown = new Set(members.map((m) => m.id))
      const added = data.users.filter((m) => !shown.has(m.id))
      setMembers((current) => [...current, ...added])
      setSkipTo(added.length === 0 ? page + 1 : null)
      setHasMore(data.hasMore)
      setLoading(false)
    } catch {
      if (controller.signal.aborted) return
      setFailed(true)
      setLoading(false)
    }
  }

  function stopLoading() {
    request?.abort()
    setLoading(false)
  }

  const reload = useEffectEvent(() => {
    stopLoading()
    setMembers([])
    setHasMore(true)
    setFailed(false)
    setSkipTo(null)
  })
  useEffect(() => {
    if (!reloadsOnFollow) return
    const listener = () => reload()
    window.addEventListener(FOLLOWS_CHANGED_EVENT, listener)
    return () => window.removeEventListener(FOLLOWS_CHANGED_EVENT, listener)
  }, [reloadsOnFollow])

  async function remove(member: Member, send: () => Promise<Response>) {
    const index = members.indexOf(member)
    stopLoading()
    setMembers((current) => current.filter((m) => m.id !== member.id))
    setSaving((count) => count + 1)
    const status = await send().then(
      (response) => response.status,
      () => 0
    )
    setSaving((count) => count - 1)
    // Drops Next.js's page cache, so going back does not show the old list.
    if (status === 204) return router.refresh()
    setMembers((current) =>
      current.some((m) => m.id === member.id)
        ? current
        : [...current.slice(0, index), member, ...current.slice(index)]
    )
    if (status === 401) openSignInPopup()
    else showToast(text.saveFailed)
  }

  return (
    <>
      <ol className={listClassName}>
        {members.map((member, index) => (
          <li key={member.id}>
            {renderMember(member, index, {
              remove: (send) => void remove(member, send),
              setFollowing: (isFollowing) =>
                setMembers((current) =>
                  current.map((m) =>
                    m.id === member.id ? { ...m, isFollowing } : m
                  )
                ),
            })}
          </li>
        ))}
      </ol>

      {members.length === 0 && !hasMore && !failed ? (
        <p className="pt-[18px] text-[14px] text-am-secondary-label">
          {emptyMessage}
        </p>
      ) : null}

      <MediaGridMore
        hasMore={hasMore && saving === 0}
        loading={loading}
        failed={failed}
        onLoadMore={load}
        onRetry={load}
      />
    </>
  )
}

export { FOLLOWS_CHANGED_EVENT, MemberList, type Member, type MemberControls }
