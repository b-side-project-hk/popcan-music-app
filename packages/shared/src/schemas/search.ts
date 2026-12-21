import { z } from "zod"

export const SEARCH_TYPES = ["songs", "albums", "artists", "playlists"] as const
export const SEARCH_FILTERS = ["all", ...SEARCH_TYPES] as const
export const SEARCH_DEFAULT_LIMIT = 4
export const SEARCH_PAGE_LIMIT = 12
export const SEARCH_MAX_LIMIT = 50
const MAX_QUERY_LENGTH = 100

export const searchQuerySchema = z.object({
  q: z.string().trim().min(1).max(MAX_QUERY_LENGTH),
  types: z
    .string()
    .default(SEARCH_TYPES.join(","))
    .transform((value) => value.split(","))
    .pipe(z.array(z.enum(SEARCH_TYPES)).min(1)),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(SEARCH_MAX_LIMIT)
    .default(SEARCH_DEFAULT_LIMIT),
  page: z.coerce.number().int().min(1).default(1),
})

export type SearchQuery = z.infer<typeof searchQuerySchema>
export type SearchType = (typeof SEARCH_TYPES)[number]
export type SearchFilter = (typeof SEARCH_FILTERS)[number]
