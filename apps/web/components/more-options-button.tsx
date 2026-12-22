import type { ReactNode } from "react"
import { MoreVertical } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"

function MoreOptionsButton({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={label}
            className="size-7 shrink-0 rounded-full text-am-secondary-label hover:bg-black/[0.06] hover:text-am-label"
          >
            <MoreVertical className="size-4" strokeWidth={2.2} />
          </Button>
        }
      />
      <DropdownMenuContent align="end">{children}</DropdownMenuContent>
    </DropdownMenu>
  )
}

export { MoreOptionsButton }
