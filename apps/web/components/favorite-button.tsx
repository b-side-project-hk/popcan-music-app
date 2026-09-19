import { Heart } from "lucide-react"

import { BurstToggleButton } from "@/components/burst-toggle-button"

function FavoriteButton({ size = "default" }: { size?: "default" | "lg" }) {
  return (
    <BurstToggleButton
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
