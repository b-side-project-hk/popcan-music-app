import { z } from "zod"

export const MEMBERS_PAGE_SIZE = 20
export const COMMUNITY_TYPES = ["following", "followers", "blocked"] as const
const MAX_MEMBER_QUERY_LENGTH = 100

const page = z.coerce.number().int().min(1)

export const communityQuerySchema = z.object({
  type: z.enum(COMMUNITY_TYPES).default("following"),
  page: page.default(1),
})

// The member search has no 400, so bad values fall back.
export const membersQuerySchema = z.object({
  q: z
    .string()
    .default("")
    .transform((value) => value.trim().slice(0, MAX_MEMBER_QUERY_LENGTH)),
  page: page.catch(1),
})

export type CommunityType = (typeof COMMUNITY_TYPES)[number]
export type CommunityQuery = z.infer<typeof communityQuerySchema>
export type MembersQuery = z.infer<typeof membersQuerySchema>
