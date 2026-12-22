import { z } from "zod"

import { MAX_NAME_LENGTH } from "@workspace/shared/schemas/limits"
import { GENDERS, LANGUAGES, VISIBILITIES } from "@workspace/shared/db/schema"

export const MAX_DESCRIPTION_LENGTH = 250
export const MAX_CUSTOM_GENDER_LENGTH = 50
export const MAX_INTERESTS = 10
export const MAX_INTEREST_LENGTH = 30
export const PICTURE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const
export const MAX_PICTURE_BYTES = 5 * 1024 * 1024

const name = z.string().trim().min(1).max(MAX_NAME_LENGTH)

const dateOfBirth = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`)
    // An impossible month or day gives an invalid date. Postgres has no year 0.
    if (Number.isNaN(date.getTime()) || value.startsWith("0000")) return false
    const today = new Date().toISOString().slice(0, 10)
    return date.toISOString().slice(0, 10) === value && value < today
  })

const interests = z
  .array(z.string().trim().min(1).max(MAX_INTEREST_LENGTH))
  .max(MAX_INTERESTS)
  .refine(
    (list) =>
      new Set(list.map((item) => item.toLowerCase())).size === list.length
  )

export const updateMeSchema = z
  .strictObject({
    firstName: name,
    lastName: name,
    // The endpoint also checks that a link is one we made for this user.
    imageUrl: z.string().nullable(),
    description: z.string().max(MAX_DESCRIPTION_LENGTH),
    gender: z.enum(GENDERS),
    customGender: z.string().trim().max(MAX_CUSTOM_GENDER_LENGTH).nullable(),
    dateOfBirth: dateOfBirth.nullable(),
    language: z.enum(LANGUAGES),
    visibility: z.enum(VISIBILITIES),
    notificationsEnabled: z.boolean(),
    interests,
  })
  .partial()
  .refine((data) => !data.customGender || data.gender === "custom")

export const setPasswordSchema = z.strictObject({ newPassword: z.string() })

export const pictureUploadSchema = z.strictObject({
  type: z.enum(PICTURE_TYPES),
  size: z.int().min(1).max(MAX_PICTURE_BYTES),
})

export type PictureUpload = z.infer<typeof pictureUploadSchema>
export type UpdateMe = z.infer<typeof updateMeSchema>
