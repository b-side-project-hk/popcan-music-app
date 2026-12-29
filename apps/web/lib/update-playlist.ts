import type { UpdatePlaylist } from "@workspace/shared/schemas/playlists"
import type { PlaylistSettings } from "@workspace/shared/types"

// Returns the saved settings, or null when saving failed.
export async function updatePlaylist(
  playlistId: string,
  changes: UpdatePlaylist
): Promise<PlaylistSettings | null> {
  try {
    const response = await fetch(`/api/playlists/${playlistId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(changes),
      keepalive: true,
    })
    return response.ok ? await response.json() : null
  } catch {
    return null
  }
}
