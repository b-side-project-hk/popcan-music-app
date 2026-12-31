"use client"

import { useCallback, useEffect, useState } from "react"
import { Bell } from "lucide-react"

import type {
  NotificationItem,
  NotificationsResponse,
} from "@workspace/shared/types"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { NotificationRow } from "@/components/notification-row"
import { useText } from "@/components/text-provider"

function NotificationsMenu() {
  const text = useText()
  // Null until the list has loaded.
  const [items, setItems] = useState<NotificationItem[] | null>(null)
  const [failed, setFailed] = useState(false)
  const hasUnread = Boolean(items?.some((item) => !item.isRead))

  const load = useCallback(() => {
    void fetch("/api/me/notifications")
      .then(async (response) => {
        if (!response.ok) throw new Error("Request failed")
        const data: NotificationsResponse = await response.json()
        setItems(data.notifications)
      })
      .catch(() => setFailed(true))
  }, [])

  useEffect(load, [load])

  async function markShownRead() {
    const ids = new Set(
      items?.filter((item) => !item.isRead).map((item) => item.id)
    )
    if (!ids.size) return
    const response = await fetch("/api/me/notifications/read", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ids: [...ids] }),
    }).catch(() => null)
    // Keep the unread dots after a failed save so the next close can retry.
    if (!response?.ok) return
    setItems(
      (current) =>
        current?.map((item) =>
          ids.has(item.id) ? { ...item, isRead: true } : item
        ) ?? null
    )
  }

  function changeOpen(open: boolean) {
    if (!open) void markShownRead()
    else if (failed) {
      setFailed(false)
      load()
    }
  }

  const message = items
    ? items.length === 0 && text.notifications.empty
    : failed
      ? text.media.loadFailed
      : text.media.loading

  return (
    <DropdownMenu onOpenChange={changeOpen}>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            aria-label={
              hasUnread ? text.notifications.bellNew : text.notifications.title
            }
            className="group relative"
          >
            <Bell />
            {hasUnread ? (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 size-2.5 rounded-full bg-am-brand ring-2 ring-background group-data-popup-open:hidden"
              />
            ) : null}
          </Button>
        }
      />
      <DropdownMenuContent className="flex h-[420px] max-h-(--available-height) w-80 flex-col p-0">
        <p className="shrink-0 border-b border-border px-3 py-2.5 text-sm font-semibold text-am-label">
          {text.notifications.title}
        </p>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1">
          {message ? (
            <p className="px-2 py-6 text-center text-[13px] text-am-secondary-label">
              {message}
            </p>
          ) : (
            items?.map((item) => <NotificationRow key={item.id} item={item} />)
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { NotificationsMenu }
