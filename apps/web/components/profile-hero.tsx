import { MemberAvatar } from "@/components/member-avatar"

function ProfileHero({
  name,
  imageUrl,
  description,
  tags,
  children,
}: {
  name: string
  imageUrl: string | null
  description: string
  tags?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-8 sm:flex-row sm:items-start">
      <MemberAvatar
        name={name}
        imageUrl={imageUrl}
        className="size-[230px] text-[112px] shadow-[0_8px_24px_rgba(0,0,0,0.16)]"
      />

      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <h1 className="text-[44px] leading-[1.05] font-bold tracking-[-0.02em] break-words text-am-label sm:text-[56px]">
          {name}
        </h1>

        {description ? (
          <p className="max-w-xl text-[15px] leading-[1.55] wrap-anywhere text-am-secondary-label">
            {description}
          </p>
        ) : null}

        {tags}

        <div className="flex flex-wrap items-center gap-3">{children}</div>
      </div>
    </div>
  )
}

export { ProfileHero }
