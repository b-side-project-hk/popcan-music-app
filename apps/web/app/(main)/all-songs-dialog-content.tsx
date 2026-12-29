"use client"

import { X } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { useText } from "@/components/text-provider"

function AllSongsDialogContent({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  const text = useText().media

  return (
    <DialogContent
      dimParent
      className="h-[90dvh] max-h-[640px] w-[calc(100vw-2rem)] max-w-3xl overflow-hidden sm:h-[80dvh]"
    >
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-black/[0.07] px-4 py-3 sm:px-8 sm:py-6">
        <DialogTitle>{title}</DialogTitle>
        <DialogClose
          render={
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={text.close}
              className="-mr-2 size-10 rounded-full"
            />
          }
        >
          <X className="size-5" />
        </DialogClose>
      </div>
      {/* A styled scroll bar stays visible. macOS hides the normal one. */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-8 sm:py-6 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-black/20">
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 *:w-full sm:grid-cols-3 md:grid-cols-4">
          {children}
        </div>
      </div>
    </DialogContent>
  )
}

export { AllSongsDialogContent }
