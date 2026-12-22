"use client"

import { Heart } from "lucide-react"

import type { MarkTarget } from "@workspace/shared/schemas/marks"
import { MarkButton } from "@/components/mark-button"
import { useText } from "@/components/text-provider"

function FavoriteButton({
  target,
  isLiked,
  size = "default",
}: {
  target?: MarkTarget
  isLiked?: boolean
  size?: "sm" | "default" | "lg"
}) {
  const text = useText().song

  return (
    <MarkButton
      kind="likes"
      target={target}
      initialActive={isLiked}
      icon={<Heart />}
      activeLabel={text.unlike}
      inactiveLabel={text.like}
      size={size}
    />
  )
}

export { FavoriteButton }
