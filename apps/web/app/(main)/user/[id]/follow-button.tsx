"use client"

import { useState } from "react"
import { UserCheck, UserPlus } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

function FollowButton({ initialFollowing }: { initialFollowing: boolean }) {
  const [following, setFollowing] = useState(initialFollowing)
  const Icon = following ? UserCheck : UserPlus

  return (
    <Button
      type="button"
      onClick={() => setFollowing((value) => !value)}
      className="h-12 w-fit gap-2 rounded-full bg-am-fill px-7 text-[16px] font-semibold text-am-red hover:bg-am-fill/70"
    >
      <Icon className="size-[18px]" strokeWidth={2.2} />
      {following ? "Following" : "Follow"}
    </Button>
  )
}

export { FollowButton }
