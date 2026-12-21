import { afterEach, expect, test, vi } from "vitest"

import { loadPickerItems } from "@/components/song-picker-items"

const signal = new AbortController().signal

function stubFetch() {
  const urls: string[] = []
  vi.stubGlobal("fetch", async (url: string) => {
    urls.push(url)
    return Response.json(
      url.startsWith("/api/search")
        ? { songs: [{ id: 1 }], albums: [{ id: 1 }] }
        : { songs: [{ id: 1 }, { id: 2 }] }
    )
  })
  return urls
}

afterEach(() => vi.unstubAllGlobals())

test("shows both lists without a filter or search word, each song once", async () => {
  const urls = stubFetch()

  const items = await loadPickerItems("", null, false, signal)

  expect(urls).toEqual(["/api/songs?new=true", "/api/songs?sort=popularity"])
  expect(items.map((item) => `${item.type} ${item.id}`)).toEqual([
    "song 1",
    "song 2",
  ])
})

test("searches all songs and albums for a search word", async () => {
  const urls = stubFetch()

  const items = await loadPickerItems("sky", null, false, signal)
  await loadPickerItems("sky", null, true, signal)

  expect(urls).toEqual([
    "/api/search?q=sky&types=songs%2Calbums&limit=50",
    "/api/search?q=sky&types=songs&limit=50",
  ])
  expect(items.map((item) => item.type)).toEqual(["song", "album"])
})

test("a filter loads its list, also with a search word", async () => {
  const urls = stubFetch()

  await loadPickerItems("", "new", false, signal)
  await loadPickerItems("sky", "popular", false, signal)

  expect(urls).toEqual([
    "/api/songs?new=true",
    "/api/songs?sort=popularity&q=sky",
  ])
})
