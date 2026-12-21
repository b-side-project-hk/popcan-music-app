"use client"

import { useEffect, useRef, useState } from "react"

import { drawCrop, getSquare, type Crop } from "@/components/settings-crop"
import { useText } from "@/components/text-provider"

const VIEW_PIXELS = 224
const MAX_ZOOM = 4

function SettingsPictureCropper({
  image,
  onChange,
}: {
  image: HTMLImageElement
  onChange: (dataUrl: string) => void
}) {
  const text = useText().settings
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointerRef = useRef<{ x: number; y: number }>(null)
  const [crop, setCrop] = useState<Crop>({
    x: image.naturalWidth / 2,
    y: image.naturalHeight / 2,
    zoom: 1,
  })

  useEffect(() => {
    drawCrop(canvasRef.current!, image, crop)
  }, [image, crop])

  function move(e: React.PointerEvent) {
    const last = pointerRef.current
    if (!last) return
    const dx = e.clientX - last.x
    const dy = e.clientY - last.y
    pointerRef.current = { x: e.clientX, y: e.clientY }
    setCrop((prev) => {
      const width = image.naturalWidth
      const height = image.naturalHeight
      const square = getSquare(width, height, prev)
      const scale = square.size / VIEW_PIXELS
      // Keeps the centre inside the edges, so dragging back works at once.
      const next = getSquare(width, height, {
        zoom: prev.zoom,
        x: square.x + square.size / 2 - dx * scale,
        y: square.y + square.size / 2 - dy * scale,
      })
      return {
        zoom: prev.zoom,
        x: next.x + next.size / 2,
        y: next.y + next.size / 2,
      }
    })
  }

  function endMove() {
    if (!pointerRef.current) return
    pointerRef.current = null
    onChange(drawCrop(canvasRef.current!, image, crop))
  }

  function zoom(value: number) {
    const next = { ...crop, zoom: value }
    setCrop(next)
    onChange(drawCrop(canvasRef.current!, image, next))
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <canvas
        ref={canvasRef}
        style={{ width: VIEW_PIXELS, height: VIEW_PIXELS }}
        className="cursor-move touch-none rounded-xl border border-black/10 in-disabled:pointer-events-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          pointerRef.current = { x: e.clientX, y: e.clientY }
        }}
        onPointerMove={move}
        onPointerUp={endMove}
        onPointerCancel={endMove}
      />
      <p className="text-[12px] text-am-secondary-label">{text.cropHint}</p>
      <label className="flex items-center gap-2 text-[13px] text-am-label">
        {text.zoom}
        <input
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={crop.zoom}
          onChange={(e) => zoom(Number(e.target.value))}
          className="w-44 accent-am-red"
        />
      </label>
    </div>
  )
}

export { SettingsPictureCropper }
