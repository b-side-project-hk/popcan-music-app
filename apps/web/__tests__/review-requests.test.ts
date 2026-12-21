import { afterEach, expect, test, vi } from "vitest"

import { publishReview, saveDraft } from "@/components/review-requests"

const FORM = { rating: 4, text: " Nice ", visibility: "followers" } as const

function mockFetch(...statuses: number[]) {
  const fetch = vi.fn<typeof globalThis.fetch>()
  for (const status of statuses) {
    fetch.mockResolvedValueOnce(
      new Response(status === 204 ? null : '{"id":"x"}', { status })
    )
  }
  vi.stubGlobal("fetch", fetch)
  return () =>
    fetch.mock.calls.map(([url, init]) => `${init?.method} ${String(url)}`)
}

afterEach(() => {
  vi.unstubAllGlobals()
})

test("a first publish is one POST", async () => {
  const calls = mockFetch(201)

  const result = await publishReview({ songId: 1 }, FORM, undefined, "d1")

  expect(result).toEqual({ ...FORM, id: "x", text: "Nice" })
  expect(calls()).toEqual(["POST /api/reviews"])
})

test("publishing again changes the review and deletes the draft", async () => {
  const calls = mockFetch(200, 204)

  await publishReview({ songId: 1 }, FORM, "r1", "d1")

  expect(calls()).toEqual(["PATCH /api/reviews/r1", "DELETE /api/me/drafts/d1"])
})

test("a failed save returns the status", async () => {
  mockFetch(500)
  expect(await saveDraft({ songId: 1 }, FORM)).toEqual({ status: 500 })

  mockFetch(200, 500)
  expect(await publishReview({ songId: 1 }, FORM, "r1", "d1")).toEqual({
    status: 500,
  })

  vi.stubGlobal("fetch", () => Promise.reject(new Error("offline")))
  expect(await publishReview({ songId: 1 }, FORM)).toEqual({ status: 0 })
})

test("an unrated draft with blank text sends nulls", async () => {
  mockFetch(200)

  const draft = await saveDraft(
    { albumId: 1 },
    { rating: 0, text: "  ", visibility: "public" }
  )

  expect(draft).toEqual({
    id: "x",
    rating: null,
    text: null,
    visibility: "public",
  })
})
