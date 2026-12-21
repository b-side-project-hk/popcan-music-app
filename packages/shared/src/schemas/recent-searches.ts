import { z } from "zod"

const MAX_ID = 2147483647

const id = z.number().int().min(1).max(MAX_ID)

// Strict objects, so sending two IDs fails.
export const recentSearchBodySchema = z.union([
  z.strictObject({ songId: id }),
  z.strictObject({ albumId: id }),
  z.strictObject({ artistId: id }),
  z.strictObject({ playlistId: z.guid() }),
])

export type RecentSearchTarget = z.infer<typeof recentSearchBodySchema>
