import { afterEach, expect, test, vi } from "vitest"

import { dragCrop, getFirstCrop } from "@/components/settings-crop"
import { uploadPicture } from "@/components/settings-upload"

const DATA_URL = "data:image/jpeg;base64,AAAA"
const LINKS = {
  uploadUrl: "https://upload.example/a.jpg",
  imageUrl: "https://img.example.com/a.jpg",
}
const realFetch = fetch

// The data URL is read for real. The endpoint and R2 are mocked.
function mockFetch(link: Response, upload: Response) {
  const mock = vi.fn(async (url: string, init?: RequestInit) => {
    if (url.startsWith("data:")) return realFetch(url, init)
    return url === "/api/me/picture" ? link : upload
  })
  vi.stubGlobal("fetch", mock)
  return mock
}

afterEach(() => {
  vi.unstubAllGlobals()
})

test("uploads the file to the link and returns the public link", async () => {
  const mock = mockFetch(Response.json(LINKS), new Response())
  expect(await uploadPicture(DATA_URL)).toBe(LINKS.imageUrl)
  expect(mock.mock.calls[1]![1]?.body).toBe(
    JSON.stringify({ type: "image/jpeg", size: 3 })
  )
  expect(mock.mock.calls[2]![0]).toBe(LINKS.uploadUrl)
  expect(mock.mock.calls[2]![1]?.method).toBe("PUT")
})

test.each([
  ["the endpoint", new Response(null, { status: 500 }), new Response()],
  ["R2", Response.json(LINKS), new Response(null, { status: 403 })],
])("returns null when %s refuses", async (_name, link, upload) => {
  mockFetch(link, upload)
  expect(await uploadPicture(DATA_URL)).toBeNull()
})

const PICTURE = { naturalWidth: 800, naturalHeight: 400 }

test("the first crop is the biggest square in the centre", () => {
  expect(getFirstCrop(PICTURE)).toEqual({ x: 200, y: 0, size: 400 })
})

test("the crop moves but stays inside the picture", () => {
  const crop = { x: 300, y: 100, size: 200 }
  expect(dragCrop(PICTURE, crop, "move", 50, -20)).toEqual({
    x: 350,
    y: 80,
    size: 200,
  })
  expect(dragCrop(PICTURE, crop, "move", 9999, -9999)).toEqual({
    x: 600,
    y: 0,
    size: 200,
  })
})

test.each([
  // Bigger, then up to the nearest edge, then down to the smallest size.
  ["se", 1, 1, { x: 300, y: 100 }, 300],
  ["nw", -1, -1, { x: 500, y: 300 }, 300],
  ["ne", 1, -1, { x: 300, y: 300 }, 300],
  ["sw", -1, 1, { x: 500, y: 100 }, 300],
] as const)(
  "dragging the %s corner keeps the opposite corner",
  (handle, outX, outY, fixed, biggest) => {
    const crop = { x: 300, y: 100, size: 200 }
    for (const [distance, size] of [
      [50, 250],
      [9999, biggest],
      [-9999, 100],
    ] as const) {
      expect(
        dragCrop(PICTURE, crop, handle, outX * distance, outY * distance)
      ).toEqual({
        x: outX === 1 ? fixed.x : fixed.x - size,
        y: outY === 1 ? fixed.y : fixed.y - size,
        size,
      })
    }
  }
)
