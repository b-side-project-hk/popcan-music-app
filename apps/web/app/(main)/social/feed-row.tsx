import Link from "next/link"

import type { FeedItem, MediaRef } from "@workspace/shared/types"
import { Artwork } from "@/components/artwork"
import { MemberAvatar } from "@/components/member-avatar"
import { ReviewLikeButton } from "@/components/review-like-button"
import { ReviewStars } from "@/components/review-stars"

function MediaLink({ media }: { media: MediaRef }) {
  return (
    <Link
      href={`/${media.mediaType.toLowerCase()}/${media.mediaId}`}
      className="group mt-2.5 flex w-fit max-w-full items-center gap-3"
    >
      <Artwork imageUrl={media.imageUrl} className="size-11 rounded-[8px]" />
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
    <Link
      href={profileHref}
      className="font-semibold text-am-label hover:underline"
    >
      {item.member.name}
    </Link>
  )

  return (
    <li className="flex gap-3.5 border-b border-black/[0.06] py-5 last:border-0">
      <Link
        href={profileHref}
        tabIndex={-1}
        aria-hidden="true"
        className="h-fit shrink-0"
      >
        <MemberAvatar
          name={item.member.name}
          imageUrl={item.member.imageUrl}
          className="size-9 text-[12px]"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="text-[13.5px] text-am-secondary-label">
              {name} {ACTION_LABEL[item.kind]}
            </span>
            {item.kind === "review" ? (
              <ReviewStars rating={item.review.rating} />
            ) : null}
          </div>
          <span className="shrink-0 text-[12.5px] text-am-secondary-label">
            {item.time}
          </span>
        </div>

        {item.kind === "review" ? (
          <>
            <MediaLink media={item.review} />
            <p className="pt-2.5 text-[13.5px] leading-[1.6] text-am-label/80">
              {item.review.text}
            </p>
            <div className="pt-3">
              <ReviewLikeButton likeCount={item.review.likes} />
            </div>
          </>
        ) : null}

        {item.kind === "like" || item.kind === "listen" ? (
          <MediaLink media={item.media} />
        ) : null}

        {item.kind === "follow" ? (
          <Link
            href={`/user/${item.followed.id}`}
            className="group mt-2.5 flex w-fit max-w-full items-center gap-3"
          >
            <MemberAvatar
              name={item.followed.name}
              imageUrl={item.followed.imageUrl}
              className="size-11 text-[12px]"
            />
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
