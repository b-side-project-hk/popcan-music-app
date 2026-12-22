import { z } from "zod"

export const SONGS_PAGE_SIZE = 12
export const FIRST_YEAR = 2022
export const SONG_SORTS = ["popularity", "newest", "oldest"] as const
const MAX_QUERY_LENGTH = 100

export const songsQuerySchema = z.object({
  q: z.string().trim().max(MAX_QUERY_LENGTH).optional(),
  new: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
  year: z
    .union([
      z.literal("").transform(() => undefined),
      z.coerce.number().int().min(FIRST_YEAR).max(new Date().getFullYear()),
    ])
    .optional(),
  sort: z.enum(SONG_SORTS).default("popularity"),
  page: z.coerce.number().int().min(1).default(1),
})

export type SongsQuery = z.infer<typeof songsQuerySchema>

const MAX_ID = 2147483647

export function parseSongId(id: string): number | null {
  const number = Number(id)
  return /^\d+$/.test(id) && number <= MAX_ID ? number : null
}
