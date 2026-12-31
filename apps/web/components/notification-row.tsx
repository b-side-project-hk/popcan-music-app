import Link from "next/link"

import type { NotificationItem } from "@workspace/shared/types"
import { DropdownMenuItem } from "@workspace/ui/components/dropdown-menu"
import { MemberAvatar } from "@/components/member-avatar"
import { useText } from "@/components/text-provider"
import { timeAgo } from "@/lib/time-ago"

function NotificationRow({ item }: { item: NotificationItem }) {
  const text = useText()
  const href =
    item.type === "follow" ? `/user/${item.user.id}` : "/profile/reviews"

  return (
    <DropdownMenuItem
      render={<Link href={href} />}
      className="items-start gap-3 px-2 py-2.5"
    >
      <MemberAvatar
        name={item.user.name}
        imageUrl={item.user.imageUrl}
        className="size-9 shrink-0 text-[16px]"
      />
      <span className="min-w-0 flex-1 break-words">
        <span className="block text-[13px] leading-[1.4] text-am-secondary-label">
          <span className="font-semibold text-am-label">{item.user.name}</span>{" "}
          {item.type === "follow" ? (
            text.notifications.followed
          ) : (
            <>
              {text.notifications.liked}{" "}
              <span className="font-semibold text-am-label">
                {item.media.title}
              </span>
            </>
          )}
        </span>
        <time
          dateTime={item.createdAt}
          className="block pt-0.5 text-[12px] text-am-secondary-label"
        >
          {timeAgo(item.createdAt, text.timeAgo)}
        </time>
      </span>
      {item.isRead ? null : (
        <span
          role="img"
          className="mt-1.5 size-2 shrink-0 rounded-full bg-am-brand"
          aria-label={text.notifications.new}
        />
      )}
    </DropdownMenuItem>
  )
}

export { NotificationRow }
