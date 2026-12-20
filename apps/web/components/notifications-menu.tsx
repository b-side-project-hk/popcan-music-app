"use client"

import { useState } from "react"
import Link from "next/link"
import { Bell } from "lucide-react"

import { NOTIFICATIONS } from "@workspace/shared/mock-data"
import type { NotificationItem } from "@workspace/shared/types"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { MemberAvatar } from "@/components/member-avatar"

function NotificationRow({
  item,
  isUnread,
}: {
  item: NotificationItem
  isUnread: boolean
}) {
  const href =
    item.kind === "follow" ? `/user/${item.member.id}` : "/profile/reviews"

  return (
    <DropdownMenuItem
      render={<Link href={href} />}
      className="items-start gap-3 px-2 py-2.5"
    >
      <MemberAvatar
        name={item.member.name}
        imageUrl={item.member.imageUrl}
        className="size-9 shrink-0 text-[12px]"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] leading-[1.4] text-am-secondary-label">
          <span className="font-semibold text-am-label">
            {item.member.name}
          </span>{" "}
          {item.kind === "follow" ? (
            "started following you"
          ) : (
            <>
              liked your review of{" "}
              <span className="font-semibold text-am-label">
                {item.review.mediaTitle}
              </span>
            </>
          )}
        </span>
        <span className="block pt-0.5 text-[12px] text-am-secondary-label">
          {item.time}
        </span>
      </span>
      {isUnread ? (
        <span
          className="mt-1.5 size-2 shrink-0 rounded-full bg-am-red"
          aria-label="New"
        />
      ) : null}
    </DropdownMenuItem>
  )
}

function NotificationsMenu() {
  const [read, setRead] = useState(false)
  const hasUnread = !read && NOTIFICATIONS.some((item) => item.isNew)

  return (
    <DropdownMenu
      onOpenChange={(open) => {
        if (!open) setRead(true)
      }}
    >
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            aria-label={hasUnread ? "Notifications, new" : "Notifications"}
            className="group relative"
          >
            <Bell />
            {hasUnread ? (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 size-2.5 rounded-full bg-am-red ring-2 ring-background group-data-popup-open:hidden"
              />
            ) : null}
          </Button>
        }
      />
      <DropdownMenuContent className="flex h-[420px] max-h-(--available-height) w-80 flex-col p-0">
        <p className="shrink-0 border-b border-border px-3 py-2.5 text-sm font-semibold text-am-label">
          Notifications
        </p>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1">
          {NOTIFICATIONS.map((item) => (
            <NotificationRow
              key={item.id}
              item={item}
              isUnread={!read && Boolean(item.isNew)}
            />
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { NotificationsMenu }
