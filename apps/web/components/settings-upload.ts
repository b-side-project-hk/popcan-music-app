// Sends the file straight to R2. Returns its public link, or null when it fails.
async function uploadPicture(dataUrl: string): Promise<string | null> {
  try {
    const file = await (await fetch(dataUrl)).blob()
    const response = await fetch("/api/me/picture", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: file.type, size: file.size }),
    })
    if (!response.ok) return null
    const { uploadUrl, imageUrl } = await response.json()
    const upload = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    })
    return upload.ok ? imageUrl : null
  } catch {
    return null
  }
}

export { uploadPicture }
