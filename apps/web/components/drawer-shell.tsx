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
  leading,
  footer,
  children,
}: {
  title: string
  leading?: ReactNode
  footer?: ReactNode
  children: ReactNode
}) {
  const text = useText().media

  return (
    <DialogContent side="right">
      <div className="flex items-center justify-between gap-3 px-8 pt-6 pb-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {leading}
          <DialogTitle className="min-w-0 text-[20px] text-am-label">
            {title}
          </DialogTitle>
        </div>
        <DialogClose
          render={
            <button
              type="button"
              aria-label={text.close}
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-am-label transition-colors hover:bg-black/[0.045]"
            />
          }
        >
          <X className="size-[18px]" strokeWidth={1.9} />
        </DialogClose>
      </div>

      {children}

      {footer ? (
        <div className="flex justify-end border-t border-black/[0.06] px-8 py-4">
          {footer}
        </div>
      ) : null}
    </DialogContent>
  )
}

export { DrawerShell }
