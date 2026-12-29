import { useEffect, useRef, useState } from "react"
import { getImageProps } from "next/image"
import { User } from "lucide-react"

import { MAX_PICTURE_BYTES, PICTURE_TYPES } from "@workspace/shared/schemas/me"
import { Button } from "@workspace/ui/components/button"
import { DialogClose, DialogTitle } from "@workspace/ui/components/dialog"
import {
  getFirstCrop,
  OUTPUT_PIXELS,
  type CroppedPicture,
} from "@/components/settings-crop"
import { SettingsError } from "@/components/settings-field"
import { SettingsPictureCropper } from "@/components/settings-picture-cropper"
import { useText } from "@/components/text-provider"

// Mounted only while the popup is open, so "Cancel" drops the changes.
function SettingsPictureEditor({
  imageUrl,
  initialPicture,
  onConfirm,
  onRemove,
}: {
  imageUrl: string | null
  initialPicture?: CroppedPicture
  onConfirm: (picture: CroppedPicture) => void
  onRemove: () => void
}) {
  const text = useText().settings
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [picture, setPicture] = useState(initialPicture)
  const [changed, setChanged] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const [error, setError] = useState<string>()

  useEffect(() => {
    if (initialPicture || !imageUrl) return
    // A canvas can only export a picture that comes from our own site.
    const { props } = getImageProps({
      src: imageUrl,
      alt: "",
      width: OUTPUT_PIXELS,
      height: OUTPUT_PIXELS,
    })
    const image = new Image()
    image.src = props.src
    image.decode().then(
      // A picture the user chose in the meantime stays.
      () => setPicture((prev) => prev ?? { image, crop: getFirstCrop(image) }),
      () => setLoadFailed(true)
    )
  }, [imageUrl, initialPicture])

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    // Lets the user pick the same file again.
    e.target.value = ""
    if (!file) return
    if (!PICTURE_TYPES.some((type) => type === file.type)) {
      return setError(text.notPicture)
    }
    if (file.size > MAX_PICTURE_BYTES) return setError(text.pictureTooBig)

    const image = new Image()
    const url = URL.createObjectURL(file)
    image.src = url
    try {
      await image.decode()
    } catch {
      return setError(text.notPicture)
    } finally {
      // The decoded picture stays usable without its link.
      URL.revokeObjectURL(url)
    }
    setError(undefined)
    setPicture({ image, crop: getFirstCrop(image) })
    setChanged(true)
  }

  return (
    <>
      <DialogTitle className="px-4 py-3 text-[18px] sm:px-6 sm:py-4">
        {text.editPicture}
      </DialogTitle>
      <div className="shrink-0 bg-am-charcoal p-6">
        <div className="[container-type:size] flex h-[min(50dvh,24rem)] items-center justify-center">
          {picture ? (
            <SettingsPictureCropper
              picture={picture}
              onChange={(crop) => {
                setPicture({ image: picture.image, crop })
                setChanged(true)
              }}
            />
          ) : imageUrl ? (
            <p role="status" className="text-[14px] text-white">
              {loadFailed ? text.loadFailed : text.loading}
            </p>
          ) : (
            <span className="flex size-40 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <User className="size-20" strokeWidth={0} fill="currentColor" />
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-2 px-4 py-3 sm:px-6 sm:py-4">
        <SettingsError message={error} />
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            {text.upload}
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={!imageUrl}
            onClick={onRemove}
            className="mr-auto text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            {text.remove}
          </Button>
          <DialogClose render={<Button type="button" variant="outline" />}>
            {text.cancel}
          </DialogClose>
          <Button
            type="button"
            disabled={!picture || !changed}
            onClick={() => picture && onConfirm(picture)}
          >
            {text.confirm}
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
    </>
  )
}

export { SettingsPictureEditor }
