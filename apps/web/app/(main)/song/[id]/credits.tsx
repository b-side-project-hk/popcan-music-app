import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import type { Credit } from "@workspace/shared/types"

import { CarouselRow } from "../../carousel-row"

function CreditCard({ name, role, initials, gradient }: Credit) {
  return (
    <div className="w-40 shrink-0">
      <Avatar className="size-40 shadow-lg">
        <AvatarFallback
          className="text-[28px] font-semibold text-white/90"
          style={{ backgroundImage: gradient }}
        >
          {initials}
        </AvatarFallback>
      </Avatar>
      <p className="truncate pt-2.5 text-[15px] leading-[19px] font-semibold text-am-label">
        {name}
      </p>
      <p className="truncate text-[14px] leading-[18px] text-am-secondary-label">
        {role}
      </p>
    </div>
  )
}

function Credits({ credits }: { credits: Credit[] }) {
  return (
    <section aria-labelledby="credits-heading" className="pt-10">
      <h2
        id="credits-heading"
        className="pb-[18px] text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label"
      >
        Credits
      </h2>
      <CarouselRow>
        {credits.map((credit) => (
          <CreditCard key={`${credit.name}-${credit.role}`} {...credit} />
        ))}
      </CarouselRow>
    </section>
  )
}

export { Credits }
