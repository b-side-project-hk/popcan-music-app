"use client"

import { ArrowLeft, ArrowRight } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

// The Button component's own :active press effect animates `transform`, which would
// fight a transform-based centering offset (the button visibly jumps and drops the
// click mid-press). Center it with `top`/`left`/`right` instead, sized for size-8 (32px).
const HALF_BUTTON_SIZE = 16

function CarouselNavButton({
  direction,
  ariaLabel,
  onClick,
  centerY,
  className,
}: {
  direction: "left" | "right"
  ariaLabel: string
  onClick: () => void
  centerY: number
  className?: string
}) {
  const Icon = direction === "left" ? ArrowLeft : ArrowRight

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label={ariaLabel}
      onClick={onClick}
      style={{ top: centerY - HALF_BUTTON_SIZE }}
      className={cn(
        "absolute z-10 rounded-full border-black/[0.07] bg-white shadow-[0_6px_20px_rgba(0,0,0,0.16)] ring-1 ring-black/[0.06] hover:bg-white",
        direction === "left" ? "left-[-16px]" : "right-[-16px]",
        className,
      )}
    >
      <Icon />
    </Button>
  )
}

export { CarouselNavButton }
