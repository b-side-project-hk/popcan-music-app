"use client"

import { ChevronDown } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { SelectMenu } from "@/components/select-menu"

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
    <SelectMenu
      value={value}
      options={options}
      onChange={onChange}
      contentClassName="w-36"
      trigger={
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
  )
}

export { FilterDropdown }
