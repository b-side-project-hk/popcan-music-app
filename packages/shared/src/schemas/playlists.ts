import { z } from "zod"

import { VISIBILITIES } from "@workspace/shared/db/schema"
import { idSchema } from "@workspace/shared/schemas/marks"
import { SONG_SORTS } from "@workspace/shared/schemas/songs"

export const PLAYLISTS_PAGE_SIZE = 12
export const PLAYLIST_FILTERS = ["all", "following"] as const
export const MY_PLAYLIST_TYPES = ["created", "saved"] as const
export const MAX_PLAYLIST_NAME_LENGTH = 80
export const MAX_PLAYLIST_DESCRIPTION_LENGTH = 250

const name = z.string().trim().min(1).max(MAX_PLAYLIST_NAME_LENGTH)
const description = z
  .string()
  .trim()
  .max(MAX_PLAYLIST_DESCRIPTION_LENGTH)
  .nullable()
  .transform((value) => value || null)
const visibility = z.enum(VISIBILITIES)

export const createPlaylistSchema = z.strictObject({
  name,
  description: description.default(null),
  visibility: visibility.default("public"),
})

export const updatePlaylistSchema = z
  .strictObject({ name, description, visibility })
  .partial()
  .refine((data) => Object.keys(data).length > 0)

const uniqueIds = z
  .array(idSchema)
  .min(1)
  .transform((ids) => [...new Set(ids)])

// A comma-separated list in the URL, e.g. "101,102".
const queryIds = z
  .string()
  .regex(/^\d+(,\d+)*$/)
  .transform((value) => value.split(",").map(Number))
  .pipe(uniqueIds)

export const addSongsSchema = z.strictObject({ songIds: uniqueIds })
// Repeated IDs stay, so that a wrong order is refused.
export const orderSongsSchema = z.strictObject({ songIds: z.array(idSchema) })
export const removeSongsSchema = z.object({ songIds: queryIds })

export const playlistsQuerySchema = z.object({
  from: z.enum(PLAYLIST_FILTERS).default("all"),
  sort: z.enum(SONG_SORTS).default("popularity"),
  page: z.coerce.number().int().min(1).default(1),
})

export const myPlaylistsQuerySchema = z.object({
  type: z.enum(MY_PLAYLIST_TYPES).default("created"),
  sort: z.enum(SONG_SORTS).default("popularity"),
  songIds: queryIds.optional(),
})

export type CreatePlaylist = z.infer<typeof createPlaylistSchema>
export type UpdatePlaylist = z.infer<typeof updatePlaylistSchema>
export type PlaylistsQuery = z.infer<typeof playlistsQuerySchema>
export type MyPlaylistsQuery = z.infer<typeof myPlaylistsQuerySchema>
