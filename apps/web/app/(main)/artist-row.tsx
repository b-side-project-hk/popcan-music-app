"use client"

import Link from "next/link"

import type { ArtistRef } from "@workspace/shared/types"
import { MemberAvatar } from "@/components/member-avatar"
import { useText } from "@/components/text-provider"

import { CarouselRow } from "./carousel-row"

function ArtistCard({ id, name, imageUrl }: ArtistRef) {
  return (
    <Link href={`/artist/${id}`} className="block w-40 shrink-0">
      <MemberAvatar
        name={name}
        imageUrl={imageUrl}
        className="size-40 text-[28px] shadow-lg"
      />
      <p className="truncate pt-2.5 text-[15px] leading-[19px] font-semibold text-am-label">
        {name}
      </p>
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
  artists: ArtistRef[]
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
