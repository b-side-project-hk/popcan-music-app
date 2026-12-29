"use client"

import { LayoutGrid, List } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { useText } from "@/components/text-provider"

const VIEW_MODES = [
  { value: "card", label: "cardView", icon: LayoutGrid },
  { value: "list", label: "listView", icon: List },
] as const
type ViewMode = (typeof VIEW_MODES)[number]["value"]

function PlaylistViewToggle({
  value,
  onChange,
}: {
  value: ViewMode
  onChange: (value: ViewMode) => void
}) {
  const text = useText().playlists

  return (
    <div className="flex items-center gap-1">
      {VIEW_MODES.map(({ value: mode, label, icon: Icon }) => (
        <Button
          key={mode}
          type="button"
          variant="ghost"
          size="icon"
          aria-label={text[label]}
          aria-pressed={value === mode}
          onClick={() => onChange(mode)}
          className={cn(
            "rounded-full text-am-secondary-label hover:bg-am-brand/15 hover:text-am-cyan",
            value === mode && "bg-am-brand/15 text-am-cyan hover:bg-am-brand/15"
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
