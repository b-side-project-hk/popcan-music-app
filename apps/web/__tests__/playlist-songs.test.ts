import { afterEach, expect, test, vi } from "vitest"

import { changePlaylistSongs, PLAYLIST_ADDED_EVENT } from "@/lib/playlist-songs"

afterEach(() => vi.unstubAllGlobals())

test("adding sends every track and animates the account after success", async () => {
  const request = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
  const account = new EventTarget()
  const animate = vi.fn()
  account.addEventListener(PLAYLIST_ADDED_EVENT, animate)
  vi.stubGlobal("fetch", request)
  vi.stubGlobal("window", account)

  const save = changePlaylistSongs("mix", [101, 102], true)
  expect(animate).not.toHaveBeenCalled()
  await expect(save).resolves.toMatchObject({ status: 204 })

  expect(request).toHaveBeenCalledWith("/api/playlists/mix/songs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: '{"songIds":[101,102]}',
  })
  expect(animate).toHaveBeenCalledOnce()
})

test("removing an album sends every track without an add animation", async () => {
  const request = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
  const account = new EventTarget()
  const animate = vi.fn()
  account.addEventListener(PLAYLIST_ADDED_EVENT, animate)
  vi.stubGlobal("fetch", request)
  vi.stubGlobal("window", account)

  await changePlaylistSongs("mix", [101, 102], false)

  expect(request).toHaveBeenCalledWith(
    "/api/playlists/mix/songs?songIds=101,102",
    {
      method: "DELETE",
    }
  )
  expect(animate).not.toHaveBeenCalled()
})

test("a failed add returns the refusal without animating the account", async () => {
  const request = vi.fn().mockResolvedValue(new Response(null, { status: 403 }))
  const account = new EventTarget()
  const animate = vi.fn()
  account.addEventListener(PLAYLIST_ADDED_EVENT, animate)
  vi.stubGlobal("fetch", request)
  vi.stubGlobal("window", account)

  await expect(changePlaylistSongs("mix", [101], true)).resolves.toMatchObject({
    status: 403,
  })
  expect(animate).not.toHaveBeenCalled()
})
