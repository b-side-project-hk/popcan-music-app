"use client"

import { useRef, useState } from "react"
import { User } from "lucide-react"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import { useText } from "@/components/text-provider"

function SettingsProfilePictureField() {
  const text = useText().settings
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setAvatarUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return URL.createObjectURL(file)
    })
  }

  function handleRemovePhoto() {
    setAvatarUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[14px] font-medium text-am-label">
        {text.picture}
      </span>
      <div className="flex items-center justify-between gap-4">
        <Avatar className="size-16">
          {avatarUrl ? (
            <AvatarImage src={avatarUrl} alt="" />
          ) : (
            <AvatarFallback className="bg-am-red text-white">
              <User className="size-7" strokeWidth={0} fill="currentColor" />
            </AvatarFallback>
          )}
        </Avatar>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="h-9 rounded-full bg-white px-4 text-[13.5px] font-semibold text-am-label"
          >
            {text.upload}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!avatarUrl}
            onClick={handleRemovePhoto}
            className="h-9 rounded-full px-4 text-[13.5px] font-semibold text-destructive hover:bg-destructive/10"
          >
            {text.remove}
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          aria-label={text.uploadPicture}
          className="hidden"
        />
      </div>
    </div>
  )
}

export { SettingsProfilePictureField }
