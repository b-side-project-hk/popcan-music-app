import { z } from "zod"

export const FEED_PAGE_SIZE = 20

export const feedQuerySchema = z.object({
  before: z.iso.datetime({ offset: true }).optional(),
})
