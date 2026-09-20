"use client"

import { cn } from "@workspace/ui/lib/utils"

function TabBar<T extends string>({
  tabs,
  activeTab,
  onChange,
}: {
  tabs: readonly T[]
  activeTab: T
  onChange: (tab: T) => void
}) {
  return (
    <div role="tablist" className="flex gap-6 border-b border-black/[0.06]">
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={activeTab === tab}
          onClick={() => onChange(tab)}
          className={cn(
            "relative pb-3 text-[15px] font-medium text-am-secondary-label transition-colors",
            activeTab === tab &&
              "font-semibold text-am-red after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:rounded-full after:bg-am-red",
          )}
        >
          {tab}
        </button>
      ))}
    </div>
  )
}

export { TabBar }
