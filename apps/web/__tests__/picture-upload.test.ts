import { afterEach, expect, test, vi } from "vitest"

import { getSquare } from "@/components/settings-crop"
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

test("the crop square stays inside the picture", () => {
  expect(getSquare(800, 400, { x: 400, y: 200, zoom: 1 })).toEqual({
    x: 200,
    y: 0,
    size: 400,
  })
  expect(getSquare(800, 400, { x: 9999, y: -50, zoom: 2 })).toEqual({
    x: 600,
    y: 0,
    size: 200,
  })
})
