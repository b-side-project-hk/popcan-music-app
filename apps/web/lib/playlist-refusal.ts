import type { PlaylistRefusal } from "@workspace/shared/db/playlists"

// The 404 or 403 of the playlist endpoints.
export function refusePlaylist(refusal: PlaylistRefusal): Response {
  return refusal === "not_found"
    ? Response.json({ error: "Playlist not found" }, { status: 404 })
    : Response.json({ error: "Not your playlist" }, { status: 403 })
}
