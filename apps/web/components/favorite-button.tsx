"use client"

import { useState } from "react"
import { Heart } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

function FavoriteButton() {
  const [liked, setLiked] = useState(false)

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={liked ? "Remove from favourites" : "Add to favourites"}
      aria-pressed={liked}
      onClick={() => setLiked((prev) => !prev)}
      className={cn(
        "size-9 shrink-0 rounded-full text-am-label/70 hover:bg-black/[0.06] hover:text-am-label",
        liked && "text-am-red hover:text-am-red",
      )}
    >
      <Heart className="size-[18px]" fill={liked ? "currentColor" : "none"} strokeWidth={2} />
    </Button>
  )
}

export { FavoriteButton }
