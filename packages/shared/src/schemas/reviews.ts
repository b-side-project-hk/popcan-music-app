import { z } from "zod"

import { VISIBILITIES } from "@workspace/shared/db/schema"
import { idSchema } from "@workspace/shared/schemas/marks"

export const REVIEWS_PAGE_SIZE = 12
export const REVIEW_SORTS = ["popularity", "newest"] as const
export const REVIEW_LIST_TYPES = ["written", "liked"] as const
export const MAX_REVIEW_LENGTH = 2000
export const MIN_RATING = 1
export const MAX_RATING = 5
export const RATING_STEP = 0.5

const content = {
  rating: z.number().min(MIN_RATING).max(MAX_RATING).multipleOf(RATING_STEP),
  text: z.string().trim().min(1).max(MAX_REVIEW_LENGTH),
}
const visibility = z.enum(VISIBILITIES)

// Strict objects, so sending both IDs fails.
export const createReviewSchema = z.union([
  z.strictObject({
    songId: idSchema,
    ...content,
    visibility: visibility.default("public"),
  }),
  z.strictObject({
    albumId: idSchema,
    ...content,
    visibility: visibility.default("public"),
  }),
])

// A draft may miss the rating or the text, but not both.
const draftContent = {
  rating: content.rating.nullable().default(null),
  text: z
    .string()
    .trim()
    .max(MAX_REVIEW_LENGTH)
    .nullable()
    .default(null)
    .transform((value) => value || null),
  visibility: visibility.default("public"),
}

export const saveDraftSchema = z
  .union([
    z.strictObject({ songId: idSchema, ...draftContent }),
    z.strictObject({ albumId: idSchema, ...draftContent }),
  ])
  .refine((data) => data.rating !== null || data.text !== null)

export const updateReviewSchema = z
  .strictObject({ ...content, visibility })
  .partial()
  .refine((data) => Object.keys(data).length > 0)

export const reviewPageSchema = z.object({
  sort: z.enum(REVIEW_SORTS).default("popularity"),
  page: z.coerce.number().int().min(1).default(1),
})

export const myReviewsQuerySchema = reviewPageSchema.extend({
  type: z.enum(REVIEW_LIST_TYPES).default("written"),
})

export type CreateReview = z.infer<typeof createReviewSchema>
export type SaveDraft = z.infer<typeof saveDraftSchema>
export type UpdateReview = z.infer<typeof updateReviewSchema>
export type ReviewPage = z.infer<typeof reviewPageSchema>
export type MyReviewsQuery = z.infer<typeof myReviewsQuerySchema>

// Review and draft IDs.
export function parseUuid(id: string): string | null {
  return z.guid().safeParse(id).success ? id : null
}
