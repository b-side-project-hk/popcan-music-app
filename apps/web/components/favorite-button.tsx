"use client"

import { Heart } from "lucide-react"

import { BurstToggleButton } from "@/components/burst-toggle-button"
import { useSignInPopup } from "@/components/feedback-provider"
import { useUser } from "@/components/user-provider"

function FavoriteButton({ size = "default" }: { size?: "default" | "lg" }) {
  const user = useUser()
  const openSignInPopup = useSignInPopup()

  function canToggle() {
    if (user) return true
    openSignInPopup()
    return false
  }

  return (
    <BurstToggleButton
      onBeforeToggle={canToggle}
      icon={<Heart />}
      activeLabel="Remove from favourites"
      inactiveLabel="Add to favourites"
      size={size}
      variant="ghost"
      className="text-am-label/70 hover:bg-black/[0.06] hover:text-am-label"
    />
  )
}

export { FavoriteButton }
