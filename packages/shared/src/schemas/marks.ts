import { z } from "zod"

import { SONG_SORTS } from "@workspace/shared/schemas/songs"

export const MARKS_PAGE_SIZE = 12
export const MARK_TYPES = ["all", "songs", "albums"] as const

const MAX_ID = 2147483647

const id = z.number().int().min(1).max(MAX_ID)
const queryId = z.string().regex(/^\d+$/).transform(Number).pipe(id)

// Strict objects, so sending both IDs fails.
export const markBodySchema = z.union([
  z.strictObject({ songId: id }),
  z.strictObject({ albumId: id }),
])

export const markQuerySchema = z.union([
  z.strictObject({ songId: queryId }),
  z.strictObject({ albumId: queryId }),
])

export const markListQuerySchema = z.object({
  type: z.enum(MARK_TYPES).default("all"),
  sort: z.enum(SONG_SORTS).default("popularity"),
  page: z.coerce.number().int().min(1).default(1),
})

export type MarkListQuery = z.infer<typeof markListQuerySchema>
export type MarkTarget = z.infer<typeof markBodySchema>
