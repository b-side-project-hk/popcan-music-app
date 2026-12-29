"use client"

import { useEffect, useRef, useState } from "react"

import {
  drawCrop,
  encodeCrop,
  getSquare,
  type Crop,
} from "@/components/settings-crop"
import { useText } from "@/components/text-provider"

const MAX_ZOOM = 4
const ZOOM_STEP = 0.01

function SettingsPictureCropper({
  image,
  onChange,
}: {
  image: HTMLImageElement
  onChange: (dataUrl: string) => void
}) {
  const text = useText().settings
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointerRef = useRef<{ id: number; x: number; y: number }>(null)
  const [zoom, setZoom] = useState(1)
  const cropRef = useRef<Crop>({
    x: image.naturalWidth / 2,
    y: image.naturalHeight / 2,
    zoom: 1,
  })

  useEffect(() => {
    drawCrop(canvasRef.current!, image, cropRef.current)
  }, [image])

  function move(e: React.PointerEvent<HTMLDivElement>) {
    const last = pointerRef.current
    if (last?.id !== e.pointerId) return
    const dx = e.clientX - last.x
    const dy = e.clientY - last.y
    pointerRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
    const prev = cropRef.current
    const width = image.naturalWidth
    const height = image.naturalHeight
    const square = getSquare(width, height, prev)
    const scale = square.size / e.currentTarget.getBoundingClientRect().width
    const next = getSquare(width, height, {
      zoom: prev.zoom,
      x: square.x + square.size / 2 - dx * scale,
      y: square.y + square.size / 2 - dy * scale,
    })
    cropRef.current = {
      zoom: prev.zoom,
      x: next.x + next.size / 2,
      y: next.y + next.size / 2,
    }
    drawCrop(canvasRef.current!, image, cropRef.current)
  }

  function endMove(e: React.PointerEvent<HTMLDivElement>) {
    if (pointerRef.current?.id !== e.pointerId) return
    pointerRef.current = null
    onChange(encodeCrop(canvasRef.current!))
  }

  function changeZoom(value: number) {
    const canvas = canvasRef.current!
    cropRef.current = { ...cropRef.current, zoom: value }
    setZoom(value)
    drawCrop(canvas, image, cropRef.current)
    onChange(encodeCrop(canvas))
  }

  return (
    <>
      <div
        className="relative size-16 shrink-0 cursor-grab touch-none overflow-hidden active:cursor-grabbing in-disabled:pointer-events-none"
        title={text.cropHint}
        onPointerDown={(e) => {
          if (e.button !== 0 || pointerRef.current) return
          e.currentTarget.setPointerCapture(e.pointerId)
          pointerRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
        }}
        onPointerMove={move}
        onPointerUp={endMove}
        onLostPointerCapture={endMove}
      >
        <canvas ref={canvasRef} className="size-full" />
        <div className="pointer-events-none absolute inset-0 rounded-full border border-white ring-1 ring-am-label/25 ring-inset" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 before:absolute before:inset-px before:border before:border-am-label/60 [&>span]:absolute [&>span]:size-2 [&>span]:border-am-label"
        >
          <span className="top-0 left-0 border-t-2 border-l-2" />
          <span className="top-0 right-0 border-t-2 border-r-2" />
          <span className="bottom-0 left-0 border-b-2 border-l-2" />
          <span className="right-0 bottom-0 border-r-2 border-b-2" />
        </div>
      </div>
      <label className="flex min-w-20 flex-1 items-center gap-2 text-[13px] text-am-label">
        {text.zoom}
        <input
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={ZOOM_STEP}
          value={zoom}
          onChange={(e) => changeZoom(Number(e.target.value))}
          className="min-w-0 flex-1 accent-am-brand any-pointer-coarse:min-h-10"
        />
      </label>
    </>
  )
}

export { SettingsPictureCropper }
