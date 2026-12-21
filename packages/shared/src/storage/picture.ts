import { randomUUID } from "node:crypto"

import type { PictureUpload } from "@workspace/shared/schemas/me"
import { presignUrl } from "@workspace/shared/storage/presign"

const UPLOAD_SECONDS = 5 * 60
const EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
}
const FILE_NAME = /^[0-9a-f-]{36}\.(jpg|png|webp)$/

function publicFolder(userId: string): string | null {
  const base = process.env.R2_PUBLIC_URL?.replace(/\/+$/, "")
  return base ? `${base}/pictures/${userId}/` : null
}

// Returns null when the R2 keys are missing.
export function createPictureUpload(
  userId: string,
  { type, size }: PictureUpload
): { uploadUrl: string; imageUrl: string } | null {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } =
    process.env
  const folder = publicFolder(userId)
  if (
    !R2_ACCOUNT_ID ||
    !R2_ACCESS_KEY_ID ||
    !R2_SECRET_ACCESS_KEY ||
    !R2_BUCKET ||
    !folder
  ) {
    return null
  }

  // A new name each time, so browsers do not show the old picture.
  const name = `${randomUUID()}.${EXTENSIONS[type]}`
  const uploadUrl = presignUrl({
    method: "PUT",
    url: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}/pictures/${userId}/${name}`,
    headers: { "content-length": String(size), "content-type": type },
    region: "auto",
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
    expiresSeconds: UPLOAD_SECONDS,
    date: new Date(),
  })
  return { uploadUrl, imageUrl: `${folder}${name}` }
}

// Only links in the user's own folder, which only our upload links can fill.
export function isOwnPictureUrl(userId: string, url: string): boolean {
  const folder = publicFolder(userId)
  return (
    folder !== null &&
    url.startsWith(folder) &&
    FILE_NAME.test(url.slice(folder.length))
  )
}
