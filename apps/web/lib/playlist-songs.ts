const PLAYLIST_ADDED_EVENT = "playlist-item-added"

async function changePlaylistSongs(
  playlistId: string,
  songIds: number[],
  add: boolean
) {
  const url = `/api/playlists/${playlistId}/songs`
  const response = await (
    add
      ? fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ songIds }),
        })
      : fetch(`${url}?songIds=${songIds.join(",")}`, { method: "DELETE" })
  ).catch(() => null)

  if (response?.ok && add) {
    window.dispatchEvent(new Event(PLAYLIST_ADDED_EVENT))
  }
  return response
}

export { changePlaylistSongs, PLAYLIST_ADDED_EVENT }
