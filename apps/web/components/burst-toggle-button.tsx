"use client"

import {
  cloneElement,
  useEffect,
  useState,
  type ReactElement,
  type SVGProps,
} from "react"

import { Button } from "@workspace/ui/components/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"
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
  showTooltip = false,
  active: parentActive,
  disabled,
  onToggle,
}: {
  icon: ReactElement<SVGProps<SVGSVGElement>>
  activeLabel: string
  inactiveLabel: string
  size?: keyof typeof SIZES
  variant?: "ghost" | "outline"
  className?: string
  fillOnActive?: boolean
  showTooltip?: boolean
  // With these two, the parent keeps the state and handles the click.
  // onToggle returns false when it did not change the state.
  active?: boolean
  disabled?: boolean
  onToggle?: () => boolean
}) {
  const [ownActive, setOwnActive] = useState(false)
  const active = parentActive ?? ownActive
  const [burstId, setBurstId] = useState(0)
  const { button, icon: iconSize, particle, radius } = SIZES[size]

  useEffect(() => {
    if (burstId === 0) return
    const timeout = setTimeout(() => setBurstId(0), 600)
    return () => clearTimeout(timeout)
  }, [burstId])

  function handleClick() {
    if (onToggle && !onToggle()) return
    if (!active) setBurstId((id) => id + 1)
    setOwnActive(!active)
  }

  // A failed save turns the button off again, so stop the animation too.
  const bursting = active && burstId > 0
  const label = active ? activeLabel : inactiveLabel

  const toggleButton = (
    <Button
      type="button"
      variant={variant}
      size="icon"
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={handleClick}
      className={cn(
        "relative shrink-0 rounded-full",
        button,
        className,
        active && "text-am-cyan hover:text-am-cyan"
      )}
    >
      {cloneElement(icon, {
        key: burstId,
        className: cn(iconSize, bursting && "animate-heart-pop"),
        fill: active && fillOnActive ? "currentColor" : "none",
        strokeWidth: 2,
      })}
      {bursting
        ? PARTICLE_ANGLES.map((angle) => {
            const radians = (angle * Math.PI) / 180
            const tx = Math.cos(radians) * radius
            const ty = Math.sin(radians) * radius
            return cloneElement(icon, {
              key: `${burstId}-${angle}`,
              "aria-hidden": true,
              className: cn(
                "pointer-events-none absolute top-1/2 left-1/2 animate-heart-particle",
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

  if (!showTooltip) return toggleButton
  return (
    <Tooltip>
      <TooltipTrigger render={toggleButton} />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

export { BurstToggleButton }
