import type { ReactNode } from "react"
import { X } from "lucide-react"

import {
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { useText } from "@/components/text-provider"

function DrawerShell({
  title,
  titleField,
  leading,
  footer,
  children,
}: {
  title: string
  // Shown in place of the title, which screen readers still get.
  titleField?: ReactNode
  leading?: ReactNode
  footer?: ReactNode
  children: ReactNode
}) {
  const text = useText().media

  return (
    <DialogContent side="right">
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 pt-4 pb-3 sm:px-8 sm:pt-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {leading}
          <DialogTitle
            className={
              titleField
                ? "sr-only"
                : "min-w-0 text-[20px] wrap-anywhere text-am-label"
            }
          >
            {title}
          </DialogTitle>
          {titleField}
        </div>
        <DialogClose
          render={
            <button
              type="button"
              aria-label={text.close}
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-am-label transition-colors hover:bg-black/[0.045] sm:size-8 any-pointer-coarse:size-10"
            />
          }
        >
          <X className="size-[18px]" strokeWidth={1.9} />
        </DialogClose>
      </div>

      {children}

      {footer ? (
        <div className="flex shrink-0 flex-wrap justify-end border-t border-black/[0.06] px-4 py-4 sm:px-8">
          {footer}
        </div>
      ) : null}
    </DialogContent>
  )
}

export { DrawerShell }
