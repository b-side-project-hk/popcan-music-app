import Link from "next/link"

import type { CommunityMember, FeedItem, MediaRef } from "@workspace/shared/types"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { ReviewLikeButton, ReviewStars } from "@/components/reviews"

function MemberAvatar({ member, className }: { member: CommunityMember; className: string }) {
  return (
    <Avatar className={className}>
      <AvatarFallback
        className="text-[12px] font-semibold text-white/90"
        style={{ backgroundImage: member.gradient }}
      >
        {member.initials}
      </AvatarFallback>
    </Avatar>
  )
}

function MediaLink({ media }: { media: MediaRef }) {
  return (
    <Link
      href={`/${media.mediaType.toLowerCase()}/${media.mediaId}`}
      className="group mt-2.5 flex w-fit max-w-full items-center gap-3"
    >
      <span
        className="size-11 shrink-0 rounded-[8px]"
        style={{ backgroundImage: media.gradient }}
        aria-hidden="true"
      />
      <span className="min-w-0">
        <span className="block truncate text-[13.5px] font-semibold text-am-label group-hover:underline">
          {media.mediaTitle}
        </span>
        <span className="block truncate text-[13px] text-am-secondary-label">
          {media.mediaType} · {media.mediaArtist}
        </span>
      </span>
    </Link>
  )
}

const ACTION_LABEL: Record<FeedItem["kind"], string> = {
  review: "reviewed",
  like: "liked",
  listen: "listened to",
  follow: "started following",
}

function FeedRow({ item }: { item: FeedItem }) {
  const profileHref = `/user/${item.member.id}`
  const name = (
    <Link href={profileHref} className="font-semibold text-am-label hover:underline">
      {item.member.name}
    </Link>
  )

  return (
    <li className="flex gap-3.5 border-b border-black/[0.06] py-5 last:border-0">
      <Link href={profileHref} tabIndex={-1} aria-hidden="true" className="h-fit shrink-0">
        <MemberAvatar member={item.member} className="size-9" />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-3">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <span className="text-[13.5px] text-am-secondary-label">
              {name} {ACTION_LABEL[item.kind]}
            </span>
            {item.kind === "review" ? <ReviewStars rating={item.review.rating} /> : null}
          </div>
          <span className="shrink-0 text-[12.5px] text-am-secondary-label">{item.time}</span>
        </div>

        {item.kind === "review" ? (
          <>
            <MediaLink media={item.review} />
            <p className="pt-2.5 text-[13.5px] leading-[1.6] text-am-label/80">{item.review.text}</p>
            <div className="pt-3">
              <ReviewLikeButton likes={item.review.likes} />
            </div>
          </>
        ) : null}

        {item.kind === "like" || item.kind === "listen" ? <MediaLink media={item.media} /> : null}

        {item.kind === "follow" ? (
          <Link href={`/user/${item.followed.id}`} className="group mt-2.5 flex w-fit max-w-full items-center gap-3">
            <MemberAvatar member={item.followed} className="size-11" />
            <span className="truncate text-[13.5px] font-semibold text-am-label group-hover:underline">
              {item.followed.name}
            </span>
          </Link>
        ) : null}
      </div>
    </li>
  )
}

export { FeedRow }
