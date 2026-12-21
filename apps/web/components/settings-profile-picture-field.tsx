"use client"

import { useRef, useState } from "react"
import { User } from "lucide-react"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import { MAX_PICTURE_BYTES, PICTURE_TYPES } from "@workspace/shared/schemas/me"
import { drawCrop, encodeCrop } from "@/components/settings-crop"
import { SettingsError } from "@/components/settings-field"
import { SettingsPictureCropper } from "@/components/settings-picture-cropper"
import { useText } from "@/components/text-provider"

function SettingsProfilePictureField({
  value,
  onChange,
}: {
  value: string | null
  onChange: (imageUrl: string | null) => void
}) {
  const text = useText().settings
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [image, setImage] = useState<HTMLImageElement>()
  const [error, setError] = useState<string>()

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    // Lets the user pick the same file again.
    e.target.value = ""
    if (!file) return
    if (!PICTURE_TYPES.some((type) => type === file.type)) {
      return setError(text.notPicture)
    }
    if (file.size > MAX_PICTURE_BYTES) return setError(text.pictureTooBig)

    const next = new Image()
    const url = URL.createObjectURL(file)
    next.src = url
    try {
      await next.decode()
    } catch {
      return setError(text.notPicture)
    } finally {
      // The decoded picture stays usable without its link.
      URL.revokeObjectURL(url)
    }
    setError(undefined)
    setImage(next)
    const centre = { x: next.naturalWidth / 2, y: next.naturalHeight / 2 }
    const canvas = document.createElement("canvas")
    drawCrop(canvas, next, { ...centre, zoom: 1 })
    onChange(encodeCrop(canvas))
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[14px] font-medium text-am-label">
        {text.picture}
      </span>
      <div className="flex flex-wrap items-center gap-4">
        {image && value?.startsWith("data:") ? (
          <SettingsPictureCropper
            key={image.src}
            image={image}
            onChange={onChange}
          />
        ) : (
          <Avatar className="size-16">
            {value ? (
              <AvatarImage src={value} alt="" />
            ) : (
              <AvatarFallback className="bg-am-red text-white">
                <User className="size-7" strokeWidth={0} fill="currentColor" />
              </AvatarFallback>
            )}
          </Avatar>
        )}
        <div className="ml-auto flex gap-2">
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
            disabled={!value}
            onClick={() => {
              setError(undefined)
              setImage(undefined)
              onChange(null)
            }}
            className="h-9 rounded-full px-4 text-[13.5px] font-semibold text-destructive hover:bg-destructive/10"
          >
            {text.remove}
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept={PICTURE_TYPES.join(",")}
          onChange={handleFileChange}
          aria-label={text.uploadPicture}
          className="hidden"
        />
      </div>
      <SettingsError message={error} />
    </div>
  )
}

export { SettingsProfilePictureField }
