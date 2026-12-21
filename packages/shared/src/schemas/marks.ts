import { z } from "zod"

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

export type MarkTarget = z.infer<typeof markBodySchema>
