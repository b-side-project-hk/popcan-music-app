import { createHmac, randomUUID } from "node:crypto"

import type { PictureUpload } from "@workspace/shared/schemas/me"
import { presignUrl } from "@workspace/shared/storage/presign"

const UPLOAD_SECONDS = 5 * 60
const DELETE_SECONDS = 60
const DELETE_TIMEOUT_MS = 5000
const EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
}
// A random ID, then our signature of it.
const FILE_NAME = /^([0-9a-f-]{36})-([0-9a-f]{32})\.(jpg|png|webp)$/

// Proves later that we made the name for this user.
function signName(secret: string, userId: string, id: string): string {
  return createHmac("sha256", secret)
    .update(`${userId}/${id}`)
    .digest("hex")
    .slice(0, 32)
}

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
  const id = randomUUID()
  const name = `${id}-${signName(R2_SECRET_ACCESS_KEY, userId, id)}.${EXTENSIONS[type]}`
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

// True only for a link that createPictureUpload made for this user.
export function isOwnPictureUrl(userId: string, url: string): boolean {
  const folder = publicFolder(userId)
  const secret = process.env.R2_SECRET_ACCESS_KEY
  if (!folder || !secret || !url.startsWith(folder)) return false
  const [, id, signature] = FILE_NAME.exec(url.slice(folder.length)) ?? []
  return id !== undefined && signature === signName(secret, userId, id)
}

// Removes a picture we made for this user. A failure is only logged.
export async function deletePicture(
  userId: string,
  imageUrl: string
): Promise<void> {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } =
    process.env
  const folder = publicFolder(userId)
  if (
    !R2_ACCOUNT_ID ||
    !R2_ACCESS_KEY_ID ||
    !R2_SECRET_ACCESS_KEY ||
    !R2_BUCKET ||
    !folder ||
    !isOwnPictureUrl(userId, imageUrl)
  ) {
    return
  }

  const url = presignUrl({
    method: "DELETE",
    url: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}/pictures/${userId}/${imageUrl.slice(folder.length)}`,
    region: "auto",
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
    expiresSeconds: DELETE_SECONDS,
    date: new Date(),
  })
  try {
    const response = await fetch(url, {
      method: "DELETE",
      signal: AbortSignal.timeout(DELETE_TIMEOUT_MS),
    })
    if (!response.ok) {
      console.error(`Picture removal failed: ${response.status}`)
    }
  } catch (error) {
    console.error("Picture removal failed", error)
  }
}
