import type { ReactNode } from "react"

import { DrawerShell } from "@/components/drawer-shell"
import { PickerList } from "@/components/picker-list"

function PickerDrawerContent<T>({
  title,
  leading,
  items,
  getKey,
  matchesQuery,
  renderItem,
  emptyMessage,
  filters,
  footer,
}: {
  title: string
  leading?: ReactNode
  items: T[]
  getKey: (item: T) => string
  matchesQuery: (item: T, query: string) => boolean
  renderItem: (item: T) => ReactNode
  emptyMessage: string
  filters?: ReactNode
  footer?: ReactNode
}) {
  return (
    <DrawerShell title={title} leading={leading} footer={footer}>
      <PickerList
        items={items}
        getKey={getKey}
        matchesQuery={matchesQuery}
        renderItem={renderItem}
        emptyMessage={emptyMessage}
        filters={filters}
      />
    </DrawerShell>
  )
}

export { PickerDrawerContent }
