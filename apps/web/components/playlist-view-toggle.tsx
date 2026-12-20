"use client"

import { LayoutGrid, List } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

const VIEW_MODES = [
  { value: "card", label: "Card view", icon: LayoutGrid },
  { value: "list", label: "List view", icon: List },
] as const
type ViewMode = (typeof VIEW_MODES)[number]["value"]

function PlaylistViewToggle({
  value,
  onChange,
}: {
  value: ViewMode
  onChange: (value: ViewMode) => void
}) {
  return (
    <div className="flex items-center gap-1">
      {VIEW_MODES.map(({ value: mode, label, icon: Icon }) => (
        <Button
          key={mode}
          type="button"
          variant="ghost"
          size="icon"
          aria-label={label}
          aria-pressed={value === mode}
          onClick={() => onChange(mode)}
          className={cn(
            "rounded-full text-am-secondary-label hover:bg-am-red/10 hover:text-am-red",
            value === mode && "bg-am-red/10 text-am-red hover:bg-am-red/10"
          )}
        >
          <Icon className="size-4" strokeWidth={2.2} />
        </Button>
      ))}
    </div>
  )
}

export { PlaylistViewToggle }
export type { ViewMode }
