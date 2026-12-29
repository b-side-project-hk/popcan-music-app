"use client"

import Link from "next/link"

import type { Credit } from "@workspace/shared/types"
import { MemberAvatar } from "@/components/member-avatar"
import { useText } from "@/components/text-provider"

import { CarouselRow } from "../../carousel-row"

function CreditCard({ artistId, name, imageUrl, roles }: Credit) {
  const text = useText().song
  return (
    <Link href={`/artist/${artistId}`} className="block w-40 shrink-0">
      <MemberAvatar
        name={name}
        imageUrl={imageUrl}
        className="size-40 text-[52px] shadow-lg"
      />
      <p className="truncate pt-2.5 text-[15px] leading-[19px] font-semibold text-am-label">
        {name}
      </p>
      <p className="truncate text-[14px] leading-[18px] text-am-secondary-label">
        {roles
          .map((role) => text.roles[role as keyof typeof text.roles])
          .join(", ")}
      </p>
    </Link>
  )
}

function Credits({ credits }: { credits: Credit[] }) {
  const text = useText().song

  if (credits.length === 0) return null

  return (
    <section aria-labelledby="credits-heading" className="pt-10">
      <h2
        id="credits-heading"
        className="pb-[18px] text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label"
      >
        {text.credits}
      </h2>
      <CarouselRow>
        {credits.map((credit) => (
          <CreditCard key={credit.artistId} {...credit} />
        ))}
      </CarouselRow>
    </section>
  )
}

export { Credits }
