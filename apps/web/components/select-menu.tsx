"use client"

import type { ReactElement } from "react"
import { Check } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { cn } from "@workspace/ui/lib/utils"

function SelectMenu({
  value,
  options,
  onChange,
  trigger,
  contentClassName,
}: {
  value: string
  options: readonly string[]
  onChange: (value: string) => void
  trigger: ReactElement
  contentClassName?: string
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent
        align="start"
        className={cn("w-36", contentClassName)}
      >
        {options.map((option) => (
          <DropdownMenuItem
            key={option}
            onClick={() => onChange(option)}
            className={cn(
              "justify-between",
              value === option &&
                "bg-am-red/10 text-am-red data-highlighted:bg-am-red/10 data-highlighted:text-am-red"
            )}
          >
            {option}
            {value === option && (
              <Check className="size-3.5" strokeWidth={2.4} />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { SelectMenu }
