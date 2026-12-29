const OUTPUT_PIXELS = 512
const JPEG_QUALITY = 0.9
// The smallest square, as a share of the shorter side of the picture.
const MIN_CROP_SHARE = 0.25

// The square cut from the picture, in pixels of the picture.
export type Crop = { x: number; y: number; size: number }

// What the user drags: the whole square or one of its corners.
export type CropHandle = "move" | "nw" | "ne" | "sw" | "se"

export type CroppedPicture = { image: HTMLImageElement; crop: Crop }

type PictureSize = Pick<HTMLImageElement, "naturalWidth" | "naturalHeight">

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

// The biggest square, in the centre.
function getFirstCrop({ naturalWidth, naturalHeight }: PictureSize): Crop {
  const size = Math.min(naturalWidth, naturalHeight)
  return { x: (naturalWidth - size) / 2, y: (naturalHeight - size) / 2, size }
}

// The square never goes past an edge of the picture.
function dragCrop(
  { naturalWidth, naturalHeight }: PictureSize,
  crop: Crop,
  handle: CropHandle,
  dx: number,
  dy: number
): Crop {
  if (handle === "move") {
    return {
      x: clamp(crop.x + dx, 0, naturalWidth - crop.size),
      y: clamp(crop.y + dy, 0, naturalHeight - crop.size),
      size: crop.size,
    }
  }
  // The opposite corner stays where it is.
  const fromLeft = handle === "nw" || handle === "sw"
  const fromTop = handle === "nw" || handle === "ne"
  const right = crop.x + crop.size
  const bottom = crop.y + crop.size
  const growth = ((fromLeft ? -dx : dx) + (fromTop ? -dy : dy)) / 2
  const size = clamp(
    crop.size + growth,
    Math.min(naturalWidth, naturalHeight) * MIN_CROP_SHARE,
    Math.min(
      fromLeft ? right : naturalWidth - crop.x,
      fromTop ? bottom : naturalHeight - crop.y
    )
  )
  return {
    x: fromLeft ? right - size : crop.x,
    y: fromTop ? bottom - size : crop.y,
    size,
  }
}

// Returns the square as a JPEG data URL.
function encodeCrop({ image, crop }: CroppedPicture) {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = OUTPUT_PIXELS
  const context = canvas.getContext("2d")!
  // JPEG has no transparency.
  context.fillStyle = "white"
  context.fillRect(0, 0, OUTPUT_PIXELS, OUTPUT_PIXELS)
  context.drawImage(
    image,
    crop.x,
    crop.y,
    crop.size,
    crop.size,
    0,
    0,
    OUTPUT_PIXELS,
    OUTPUT_PIXELS
  )
  return canvas.toDataURL("image/jpeg", JPEG_QUALITY)
}

export { dragCrop, encodeCrop, getFirstCrop, OUTPUT_PIXELS }
