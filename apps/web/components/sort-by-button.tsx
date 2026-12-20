"use client"

import { ChevronDown, ListFilter } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { useText } from "@/components/text-provider"

function SortByButton({
  options,
  onSelect,
}: {
  options: readonly string[]
  onSelect: (option: string) => void
}) {
  const text = useText().songs

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 rounded-full px-3 text-[13px] font-semibold text-am-label"
          >
            <ListFilter className="size-3.5" strokeWidth={2.2} />
            {text.sortBy}
            <ChevronDown className="size-3.5" strokeWidth={2.2} />
          </Button>
        }
      />
      <DropdownMenuContent>
        {options.map((option) => (
          <DropdownMenuItem key={option} onClick={() => onSelect(option)}>
            {option}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { SortByButton }
