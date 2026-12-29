"use client"

import { useState } from "react"
import { User } from "lucide-react"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@workspace/ui/components/dialog"
import { encodeCrop, type CroppedPicture } from "@/components/settings-crop"
import { SettingsPictureEditor } from "@/components/settings-picture-editor"
import { useText } from "@/components/text-provider"

function SettingsProfilePictureField({
  value,
  onChange,
}: {
  value: string | null
  // Tells whether the picture is saved.
  onChange: (imageUrl: string | null) => Promise<boolean>
}) {
  const text = useText().settings
  const [open, setOpen] = useState(false)
  // Kept, so the user can edit the crop of a new picture again.
  const [picture, setPicture] = useState<CroppedPicture>()

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[14px] font-medium text-am-label">
        {text.picture}
      </span>
      <div className="flex items-center gap-4">
        <Avatar className="size-16">
          {value ? (
            <AvatarImage src={value} alt="" />
          ) : (
            <AvatarFallback className="bg-primary text-primary-foreground">
              <User className="size-7" strokeWidth={0} fill="currentColor" />
            </AvatarFallback>
          )}
        </Avatar>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={text.editPicture}
                className="h-9 rounded-full bg-white px-4 text-[13.5px] font-semibold text-am-label"
              />
            }
          >
            {text.edit}
          </DialogTrigger>
          <DialogContent dimParent className="w-[calc(100vw-2rem)] max-w-xl">
            <SettingsPictureEditor
              imageUrl={value}
              initialPicture={picture}
              onConfirm={async (next) => {
                setOpen(false)
                if (await onChange(encodeCrop(next))) setPicture(next)
              }}
              onRemove={async () => {
                setOpen(false)
                if (await onChange(null)) setPicture(undefined)
              }}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}

export { SettingsProfilePictureField }
