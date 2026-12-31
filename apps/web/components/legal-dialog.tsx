"use client"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import type { LegalSection } from "@workspace/shared/legal/terms"
import { useText } from "@/components/text-provider"

export function LegalDialog({
  label,
  title,
  sections,
  className,
}: {
  label: string
  title: string
  sections: LegalSection[]
  className?: string
}) {
  const text = useText().signIn

  return (
    <Dialog>
      <DialogTrigger
        className={cn(
          "text-foreground underline underline-offset-2",
          className
        )}
      >
        {label}
      </DialogTrigger>
      <DialogContent dimParent className="max-h-[80vh] w-[90vw] max-w-lg">
        <div className="border-b border-black/[0.07] px-8 py-6">
          <DialogTitle>{title}</DialogTitle>
        </div>
        <div className="flex flex-col gap-4 overflow-y-auto px-8 py-6">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-semibold">{section.heading}</h2>
              <p className="mt-1 text-muted-foreground">{section.body}</p>
            </section>
          ))}
        </div>
        <div className="border-t border-black/[0.07] px-8 py-4">
          <DialogClose render={<Button className="rounded-full" />}>
            {text.close}
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  )
}
