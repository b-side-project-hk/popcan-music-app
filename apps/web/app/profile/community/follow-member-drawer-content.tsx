import { UserPlus } from "lucide-react"

import { SUGGESTED_MEMBERS } from "@workspace/shared/mock-data"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { BurstToggleButton } from "@/components/burst-toggle-button"
import { PickerDrawerContent } from "@/components/picker-drawer-content"

function FollowMemberDrawerContent() {
  return (
    <PickerDrawerContent
      title="Follow a member"
      items={SUGGESTED_MEMBERS}
      getKey={(member) => member.name}
      matchesQuery={(member, q) => member.name.toLowerCase().includes(q)}
      emptyMessage="No members found."
      renderItem={(member) => (
        <div className="flex items-center gap-3 rounded-[8px] px-3 py-2.5 transition-colors hover:bg-black/[0.045]">
          <Avatar className="size-12 shrink-0">
            <AvatarFallback
              className="text-[13px] font-semibold text-white/90"
              style={{ backgroundImage: member.gradient }}
            >
              {member.initials}
            </AvatarFallback>
          </Avatar>
          <p className="min-w-0 flex-1 truncate text-[14px] font-semibold text-am-label">
            {member.name}
          </p>
          <BurstToggleButton
            icon={<UserPlus />}
            activeLabel={`Unfollow ${member.name}`}
            inactiveLabel={`Follow ${member.name}`}
            fillOnActive={false}
            size="sm"
            variant="ghost"
            className="text-am-label/70 hover:bg-black/[0.06] hover:text-am-label"
          />
        </div>
      )}
    />
  )
}

export { FollowMemberDrawerContent }
