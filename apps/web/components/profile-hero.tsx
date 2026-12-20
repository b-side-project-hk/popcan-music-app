import type { MockArtist } from "@workspace/shared/types"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"

function ProfileHero({
  name,
  initials,
  gradient,
  description,
  tags,
  children,
}: MockArtist & {
  description: string
  tags?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-8 sm:flex-row sm:items-start">
      <Avatar className="size-[230px] shrink-0 shadow-[0_8px_24px_rgba(0,0,0,0.16)]">
        <AvatarFallback
          className="text-[64px] font-semibold text-white/90"
          style={{ backgroundImage: gradient }}
        >
          {initials}
        </AvatarFallback>
      </Avatar>

      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <h1 className="text-[44px] leading-[1.05] font-bold tracking-[-0.02em] break-words text-am-label sm:text-[56px]">
          {name}
        </h1>

        {description ? (
          <p className="max-w-xl text-[15px] leading-[1.55] text-am-secondary-label">
            {description}
          </p>
        ) : null}

        {tags}

        <div className="flex items-center gap-3">{children}</div>
      </div>
    </div>
  )
}

export { ProfileHero }
