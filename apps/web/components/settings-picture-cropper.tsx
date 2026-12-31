import { useEffect, useRef } from "react"

import {
  dragCrop,
  type Crop,
  type CroppedPicture,
  type CropHandle,
} from "@/components/settings-crop"
import { useText } from "@/components/text-provider"

// How far an arrow key moves, as a share of the picture's width.
const KEY_STEP = 0.02
const KEY_DIRECTIONS: Record<string, { x: number; y: number }> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
}

// The white marks sit just outside the corners.
const HANDLES: { handle: CropHandle; className: string }[] = [
  { handle: "move", className: "inset-0 cursor-move" },
  {
    handle: "nw",
    className:
      "-top-5 -left-5 size-10 cursor-nwse-resize before:top-4 before:left-4 before:border-t-4 before:border-l-4",
  },
  {
    handle: "ne",
    className:
      "-top-5 -right-5 size-10 cursor-nesw-resize before:top-4 before:right-4 before:border-t-4 before:border-r-4",
  },
  {
    handle: "sw",
    className:
      "-bottom-5 -left-5 size-10 cursor-nesw-resize before:bottom-4 before:left-4 before:border-b-4 before:border-l-4",
  },
  {
    handle: "se",
    className:
      "-right-5 -bottom-5 size-10 cursor-nwse-resize before:right-4 before:bottom-4 before:border-r-4 before:border-b-4",
  },
]

// Fills its parent, which must be a size container.
function SettingsPictureCropper({
  picture: { image, crop },
  onChange,
}: {
  picture: CroppedPicture
  onChange: (crop: Crop) => void
}) {
  const text = useText().settings
  const pictureRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{
    id: number
    x: number
    y: number
    crop: Crop
    handle: CropHandle
  }>(null)
  const { naturalWidth, naturalHeight } = image
  const ratio = naturalWidth / naturalHeight
  const square = {
    left: `${(crop.x / naturalWidth) * 100}%`,
    top: `${(crop.y / naturalHeight) * 100}%`,
    width: `${(crop.size / naturalWidth) * 100}%`,
  }

  // Shows the loaded picture itself, because its link may be gone.
  useEffect(() => {
    pictureRef.current!.replaceChildren(image)
  }, [image])

  function startDrag(e: React.PointerEvent, handle: CropHandle) {
    if (e.button !== 0 || dragRef.current) return
    const { pointerId: id, clientX: x, clientY: y } = e
    e.currentTarget.setPointerCapture(id)
    dragRef.current = { id, x, y, crop, handle }
  }

  function drag(e: React.PointerEvent) {
    const start = dragRef.current
    if (start?.id !== e.pointerId) return
    const scale = naturalWidth / pictureRef.current!.clientWidth
    const dx = (e.clientX - start.x) * scale
    const dy = (e.clientY - start.y) * scale
    onChange(dragCrop(image, start.crop, start.handle, dx, dy))
  }

  function endDrag(e: React.PointerEvent) {
    if (dragRef.current?.id === e.pointerId) dragRef.current = null
  }

  function pressKey(e: React.KeyboardEvent, handle: CropHandle) {
    const direction = KEY_DIRECTIONS[e.key]
    if (!direction) return
    e.preventDefault()
    const step = naturalWidth * KEY_STEP
    onChange(
      dragCrop(image, crop, handle, direction.x * step, direction.y * step)
    )
  }

  return (
    <div
      className="relative shrink-0 select-none"
      style={{ aspectRatio: ratio, width: `min(100cqw, 100cqh * ${ratio})` }}
    >
      <div
        ref={pictureRef}
        className="size-full bg-white [&>img]:pointer-events-none [&>img]:size-full"
      />
      {/* The shadows dim what is outside the square, then outside the circle. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          style={square}
          className="absolute aspect-square shadow-[0_0_0_100vmax] shadow-black/50"
        />
        <div
          style={square}
          className="absolute aspect-square rounded-full shadow-[0_0_0_100vmax] shadow-black/50"
        />
      </div>
      <div
        style={square}
        className="absolute aspect-square ring-2 ring-white/60"
        onPointerMove={drag}
        onLostPointerCapture={endDrag}
      >
        {HANDLES.map(({ handle, className }) => (
          <button
            key={handle}
            type="button"
            aria-label={handle === "move" ? text.cropMove : text.cropResize}
            onPointerDown={(e) => startDrag(e, handle)}
            onKeyDown={(e) => pressKey(e, handle)}
            className={`absolute touch-none outline-none before:absolute before:size-6 before:border-white focus-visible:ring-3 focus-visible:ring-ring ${className}`}
          />
        ))}
      </div>
    </div>
  )
}

export { SettingsPictureCropper }
