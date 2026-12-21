"use client"

import { Headphones } from "lucide-react"

import type { MarkTarget } from "@workspace/shared/schemas/marks"
import { MarkButton } from "@/components/mark-button"
import { useText } from "@/components/text-provider"

function ListenedButton({
  target,
  isListened,
  size = "default",
}: {
  target: MarkTarget
  isListened: boolean
  size?: "sm" | "default" | "lg"
}) {
  const text = useText().song

  return (
    <MarkButton
      kind="listens"
      target={target}
      initialActive={isListened}
      icon={<Headphones />}
      activeLabel={text.unmarkListened}
      inactiveLabel={text.markListened}
      size={size}
      fillOnActive={false}
    />
  )
}

export { ListenedButton }
