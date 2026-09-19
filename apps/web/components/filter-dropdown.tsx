"use client"

import { Check, ChevronDown } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { cn } from "@workspace/ui/lib/utils"

function FilterDropdown({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: string
  options: readonly string[]
  onChange: (value: string) => void
  ariaLabel: string
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            aria-label={ariaLabel}
            className="h-[28px] shrink-0 gap-1 rounded-full bg-white px-3 text-[13px] font-medium text-am-label shadow-sm hover:bg-white aria-expanded:bg-white"
          >
            {value}
            <ChevronDown className="size-3.5" strokeWidth={2.4} />
          </Button>
        }
      />
      <DropdownMenuContent align="start" className="w-36">
        {options.map((option) => (
          <DropdownMenuItem
            key={option}
            onClick={() => onChange(option)}
            className={cn(
              "justify-between",
              value === option &&
                "bg-am-red/10 text-am-red data-highlighted:bg-am-red/10 data-highlighted:text-am-red",
            )}
          >
            {option}
            {value === option && <Check className="size-3.5" strokeWidth={2.4} />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { FilterDropdown }
