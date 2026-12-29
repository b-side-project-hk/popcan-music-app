"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"
import { cn } from "cn"

function ToggleGroup(props: React.ComponentProps<typeof ToggleGroupPrimitive>) {
  return <ToggleGroupPrimitive data-slot="toggle-group" {...props} />
}

function ToggleGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof TogglePrimitive>) {
  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      className={cn(
        "rounded-full px-4 py-2 text-[14px] font-medium text-am-label transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring any-pointer-coarse:min-h-10 any-pointer-coarse:min-w-10",
        "bg-am-fill hover:bg-black/[0.06]",
        "data-[pressed]:bg-black/[0.055] data-[pressed]:text-am-cyan data-[pressed]:hover:bg-black/[0.055]",
        className
      )}
      {...props}
    />
  )
}

export { ToggleGroup, ToggleGroupItem }
