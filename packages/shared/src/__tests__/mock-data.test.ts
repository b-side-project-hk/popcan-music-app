import { expect, test } from "vitest"

import { getSongById } from "@workspace/shared/mock-data"

test("getSongById returns the song with that id", () => {
  expect(getSongById(101)?.title).toBe("Midnight Glow")
})

test("getSongById returns undefined for an unknown id", () => {
  expect(getSongById(999999)).toBeUndefined()
})
