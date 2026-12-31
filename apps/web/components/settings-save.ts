import type { Me } from "@workspace/shared/types"
import { getChanges, type SettingsDraft } from "@/components/settings-draft"
import { uploadPicture } from "@/components/settings-upload"

// Returns the saved account, or the name of the message that says what failed.
// Returns `me` itself when there is nothing to save.
async function saveSettings(
  me: Me,
  values: Partial<SettingsDraft>
): Promise<Me | "saveFailed" | "uploadFailed"> {
  const changes = getChanges(me, values)
  if (values.imageUrl?.startsWith("data:")) {
    const imageUrl = await uploadPicture(values.imageUrl)
    if (!imageUrl) return "uploadFailed"
    changes.imageUrl = imageUrl
  }
  if (Object.keys(changes).length === 0) return me
  try {
    const response = await fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(changes),
      keepalive: true,
    })
    return response.ok ? await response.json() : "saveFailed"
  } catch {
    return "saveFailed"
  }
}

export { saveSettings }
