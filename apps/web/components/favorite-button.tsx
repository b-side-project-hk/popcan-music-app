"use client"

import { useEffect, useState } from "react"
import { Heart } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

const PARTICLE_ANGLES = [0, 60, 120, 180, 240, 300]

const SIZES = {
  default: { button: "size-9", icon: "size-[18px]", particle: "size-2.5", radius: 20 },
  lg: { button: "size-10", icon: "size-6", particle: "size-3.5", radius: 24 },
}

function FavoriteButton({ size = "default" }: { size?: keyof typeof SIZES }) {
  const [liked, setLiked] = useState(false)
  const [burstId, setBurstId] = useState(0)
  const { button, icon, particle, radius } = SIZES[size]

  useEffect(() => {
    if (burstId === 0) return
    const timeout = setTimeout(() => setBurstId(0), 600)
    return () => clearTimeout(timeout)
  }, [burstId])

  function handleClick() {
    setLiked((prev) => {
      const next = !prev
      if (next) setBurstId((id) => id + 1)
      return next
    })
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={liked ? "Remove from favourites" : "Add to favourites"}
      aria-pressed={liked}
      onClick={handleClick}
      className={cn(
        "relative shrink-0 rounded-full text-am-label/70 hover:bg-black/[0.06] hover:text-am-label",
        button,
        liked && "text-am-red hover:text-am-red",
      )}
    >
      <Heart
        key={burstId}
        className={cn(icon, burstId > 0 && "animate-heart-pop")}
        fill={liked ? "currentColor" : "none"}
        strokeWidth={2}
      />
      {burstId > 0
        ? PARTICLE_ANGLES.map((angle) => {
            const radians = (angle * Math.PI) / 180
            const tx = Math.cos(radians) * radius
            const ty = Math.sin(radians) * radius
            return (
              <Heart
                key={`${burstId}-${angle}`}
                aria-hidden
                className={cn(
                  "animate-heart-particle pointer-events-none absolute top-1/2 left-1/2 text-am-red",
                  particle,
                )}
                style={{ "--tx": `${tx}px`, "--ty": `${ty}px` } as React.CSSProperties}
                fill="currentColor"
                strokeWidth={0}
              />
            )
          })
        : null}
    </Button>
  )
}

export { FavoriteButton }
