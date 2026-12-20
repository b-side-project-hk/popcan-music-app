import { expect, test } from "vitest"

import { getSongById } from "@workspace/shared/mock-data"

test("getSongById returns the song with that id", () => {
  expect(getSongById("midnight-glow")?.title).toBe("Midnight Glow")
})

test("getSongById returns undefined for an unknown id", () => {
  expect(getSongById("no-such-song")).toBeUndefined()
})
