"use client"

import {
  cloneElement,
  useEffect,
  useState,
  type ReactElement,
  type SVGProps,
} from "react"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

const PARTICLE_ANGLES = [0, 60, 120, 180, 240, 300]

const SIZES = {
  sm: { button: "size-8", icon: "size-4", particle: "size-2", radius: 16 },
  default: {
    button: "size-9",
    icon: "size-[18px]",
    particle: "size-2.5",
    radius: 20,
  },
  lg: { button: "size-10", icon: "size-6", particle: "size-3.5", radius: 24 },
}

function BurstToggleButton({
  icon,
  activeLabel,
  inactiveLabel,
  size = "default",
  variant = "ghost",
  className,
  fillOnActive = true,
  onBeforeToggle,
}: {
  icon: ReactElement<SVGProps<SVGSVGElement>>
  activeLabel: string
  inactiveLabel: string
  size?: keyof typeof SIZES
  variant?: "ghost" | "outline"
  className?: string
  fillOnActive?: boolean
  onBeforeToggle?: () => boolean
}) {
  const [active, setActive] = useState(false)
  const [burstId, setBurstId] = useState(0)
  const { button, icon: iconSize, particle, radius } = SIZES[size]

  useEffect(() => {
    if (burstId === 0) return
    const timeout = setTimeout(() => setBurstId(0), 600)
    return () => clearTimeout(timeout)
  }, [burstId])

  function handleClick() {
    if (onBeforeToggle && !onBeforeToggle()) return
    setActive((prev) => {
      const next = !prev
      if (next) setBurstId((id) => id + 1)
      return next
    })
  }

  return (
    <Button
      type="button"
      variant={variant}
      size="icon"
      aria-label={active ? activeLabel : inactiveLabel}
      aria-pressed={active}
      onClick={handleClick}
      className={cn(
        "relative shrink-0 rounded-full",
        button,
        className,
        active && "text-am-red hover:text-am-red"
      )}
    >
      {cloneElement(icon, {
        key: burstId,
        className: cn(iconSize, burstId > 0 && "animate-heart-pop"),
        fill: active && fillOnActive ? "currentColor" : "none",
        strokeWidth: 2,
      })}
      {burstId > 0
        ? PARTICLE_ANGLES.map((angle) => {
            const radians = (angle * Math.PI) / 180
            const tx = Math.cos(radians) * radius
            const ty = Math.sin(radians) * radius
            return cloneElement(icon, {
              key: `${burstId}-${angle}`,
              "aria-hidden": true,
              className: cn(
                "pointer-events-none absolute top-1/2 left-1/2 animate-heart-particle text-am-red",
                particle
              ),
              style: {
                "--tx": `${tx}px`,
                "--ty": `${ty}px`,
              } as React.CSSProperties,
              fill: "currentColor",
              strokeWidth: 0,
            })
          })
        : null}
    </Button>
  )
}

export { BurstToggleButton }
