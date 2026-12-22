import Link from "next/link"

import type { CommunityType } from "@workspace/shared/schemas/community"
import { Button, buttonVariants } from "@workspace/ui/components/button"
import { DropdownMenuItem } from "@workspace/ui/components/dropdown-menu"
import { cn } from "@workspace/ui/lib/utils"
import { MemberAvatar } from "@/components/member-avatar"
import { MoreOptionsButton } from "@/components/more-options-button"
import { useText } from "@/components/text-provider"

import type { Member, MemberControls } from "./member-list"

const BUTTON_CLASS =
  "h-8 rounded-full bg-white px-3 text-[13px] font-semibold text-am-label"

function MemberRow({
  type,
  number,
  member,
  remove,
}: {
  type: CommunityType
  number: number
  member: Member
  remove: MemberControls["remove"]
}) {
  const text = useText().community
  const send = (action: "follow" | "block", method: "POST" | "DELETE") =>
    remove(() => fetch(`/api/users/${member.id}/${action}`, { method }))

  return (
    <div className="flex items-center gap-3 py-3">
      <span className="w-5 shrink-0 text-[13px] text-am-secondary-label tabular-nums">
        {number}
      </span>
      <MemberAvatar
        name={member.name}
        imageUrl={member.imageUrl}
        className="size-9 text-[12px]"
      />
      <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-am-label">
        {member.name}
      </span>

      {type === "blocked" ? (
        <Button
          variant="outline"
          size="sm"
          className={BUTTON_CLASS}
          onClick={() => send("block", "DELETE")}
        >
          {text.unblock}
        </Button>
      ) : (
        <div className="flex items-center gap-2">
          <Link
            href={`/user/${member.id}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              BUTTON_CLASS
            )}
          >
            {text.goToProfile}
          </Link>
          <MoreOptionsButton
            label={text.moreOptions.replace("{name}", member.name)}
          >
            {type === "following" ? (
              <DropdownMenuItem onClick={() => send("follow", "DELETE")}>
                {text.unfollow}
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem onClick={() => send("block", "POST")}>
              {text.block}
            </DropdownMenuItem>
          </MoreOptionsButton>
        </div>
      )}
    </div>
  )
}

export { MemberRow }
