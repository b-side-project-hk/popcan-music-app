import type { CommunityMember } from "@workspace/shared/types"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"

function MemberAvatar({
  member,
  className,
}: {
  member: CommunityMember
  className: string
}) {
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

export { MemberAvatar }
