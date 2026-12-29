"use client"

import Link from "next/link"

import type { ArtistRef } from "@workspace/shared/types"
import { MemberAvatar } from "@/components/member-avatar"
import { useText } from "@/components/text-provider"

import { CarouselRow } from "./carousel-row"

type RowArtist = ArtistRef & { workCount?: number }

function ArtistCard({ id, name, imageUrl, workCount }: RowArtist) {
  const text = useText().artist

  return (
    <Link href={`/artist/${id}`} className="block w-40 shrink-0">
      <MemberAvatar
        name={name}
        imageUrl={imageUrl}
        className="size-40 text-[52px] shadow-lg"
      />
      <p className="truncate pt-2.5 text-[15px] leading-[19px] font-semibold text-am-label">
        {name}
      </p>
      {workCount !== undefined ? (
        <p className="truncate text-[14px] leading-[18px] text-am-secondary-label">
          {workCount === 1
            ? text.oneWork
            : text.workCount.replace("{count}", String(workCount))}
        </p>
      ) : null}
    </Link>
  )
}

function ArtistRow({
  id,
  title,
  artists,
}: {
  id: string
  title: string
  artists: RowArtist[]
}) {
  const text = useText().home

  return (
    <section aria-labelledby={`${id}-heading`}>
      <h2
        id={`${id}-heading`}
        className="pb-[18px] text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label"
      >
        {title}
      </h2>
      {artists.length === 0 ? (
        <p className="text-[14px] text-am-secondary-label">{text.empty}</p>
      ) : (
        <CarouselRow>
          {artists.map((artist) => (
            <ArtistCard key={artist.id} {...artist} />
          ))}
        </CarouselRow>
      )}
    </section>
  )
}

export { ArtistRow }
