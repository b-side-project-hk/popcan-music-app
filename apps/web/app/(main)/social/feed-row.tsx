"use client"

import Link from "next/link"

import type { FeedItem } from "@workspace/shared/types"
import { Artwork } from "@/components/artwork"
import { MemberAvatar } from "@/components/member-avatar"
import { ReviewLikeButton } from "@/components/review-like-button"
import { ReviewStars } from "@/components/review-stars"
import { useText } from "@/components/text-provider"
import { timeAgo } from "@/lib/time-ago"

import { FeedTarget } from "./feed-target"

const PICTURE_CLASS = "size-11 rounded-[8px]"

function FeedRow({ item }: { item: FeedItem }) {
  const text = useText()
  const profileHref = `/user/${item.user.id}`
  const actions: Record<FeedItem["type"], string> = {
    review: text.social.reviewed,
    like: text.social.liked,
    listen: text.social.listened,
    follow: text.social.followed,
    playlist: text.social.created,
  }

  return (
    <li className="flex gap-3.5 border-b border-black/[0.06] py-5 last:border-0">
      <Link
        href={profileHref}
        tabIndex={-1}
        aria-hidden="true"
        className="h-fit shrink-0"
      >
        <MemberAvatar
          name={item.user.name}
          imageUrl={item.user.imageUrl}
          className="size-9 text-[12px]"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="text-[13.5px] text-am-secondary-label">
              <Link
                href={profileHref}
                className="font-semibold text-am-label hover:underline"
              >
                {item.user.name}
              </Link>{" "}
              {actions[item.type]}
            </span>
            {item.type === "review" ? (
              <ReviewStars rating={item.review.rating} />
            ) : null}
          </div>
          {/* The server and the browser can be a minute apart. */}
          <time
            dateTime={item.createdAt}
            suppressHydrationWarning
            className="shrink-0 text-[12.5px] text-am-secondary-label"
          >
            {timeAgo(item.createdAt, text.timeAgo)}
          </time>
        </div>

        {item.type === "follow" ? (
          <FeedTarget
            href={`/user/${item.followed.id}`}
            picture={
              <MemberAvatar
                name={item.followed.name}
                imageUrl={item.followed.imageUrl}
                className="size-11 text-[12px]"
              />
            }
            title={item.followed.name}
          />
        ) : item.type === "playlist" ? (
          <FeedTarget
            href={`/playlists/${item.playlist.id}`}
            picture={<Artwork imageUrl={null} className={PICTURE_CLASS} />}
            title={item.playlist.name}
            subtitle={text.search.playlist}
          />
        ) : (
          <FeedTarget
            href={`/${item.media.type}/${item.media.id}`}
            picture={
              <Artwork
                imageUrl={item.media.imageUrl}
                className={PICTURE_CLASS}
              />
            }
            title={item.media.title}
            subtitle={`${text.search[item.media.type]} · ${item.media.artist}`}
          />
        )}

        {item.type === "review" ? (
          <>
            <p className="pt-2.5 text-[13.5px] leading-[1.6] break-words whitespace-pre-line text-am-label/80">
              {item.review.text}
            </p>
            <div className="pt-3">
              <ReviewLikeButton
                reviewId={item.review.id}
                likeCount={item.review.likeCount}
                isLiked={item.review.isLiked}
              />
            </div>
          </>
        ) : null}
      </div>
    </li>
  )
}

export { FeedRow }
