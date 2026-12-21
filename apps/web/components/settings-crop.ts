const OUTPUT_PIXELS = 512
const JPEG_QUALITY = 0.9

// The centre of the square, in pixels of the picture, and how far it is zoomed.
export type Crop = { x: number; y: number; zoom: number }

// The square cut from the picture. It never goes past an edge.
function getSquare(width: number, height: number, crop: Crop) {
  const size = Math.min(width, height) / crop.zoom
  const clamp = (centre: number, length: number) =>
    Math.min(Math.max(centre - size / 2, 0), length - size)
  return { x: clamp(crop.x, width), y: clamp(crop.y, height), size }
}

// Draws the square on the canvas and returns it as a JPEG data URL.
function drawCrop(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  crop: Crop
): string {
  canvas.width = canvas.height = OUTPUT_PIXELS
  const context = canvas.getContext("2d")!
  const { x, y, size } = getSquare(
    image.naturalWidth,
    image.naturalHeight,
    crop
  )
  // JPEG has no transparency.
  context.fillStyle = "white"
  context.fillRect(0, 0, OUTPUT_PIXELS, OUTPUT_PIXELS)
  context.drawImage(image, x, y, size, size, 0, 0, OUTPUT_PIXELS, OUTPUT_PIXELS)
  return canvas.toDataURL("image/jpeg", JPEG_QUALITY)
}

export { drawCrop, getSquare }
