import { z } from "zod"

import { MAX_NAME_LENGTH } from "@workspace/shared/schemas/limits"
import { GENDERS, LANGUAGES, VISIBILITIES } from "@workspace/shared/db/schema"

export const MAX_DESCRIPTION_LENGTH = 250
export const MAX_CUSTOM_GENDER_LENGTH = 50
export const MAX_INTERESTS = 10
export const MAX_INTEREST_LENGTH = 30

const name = z.string().trim().min(1).max(MAX_NAME_LENGTH)

const dateOfBirth = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`)
    return (
      date.toISOString().slice(0, 10) === value && date.getTime() < Date.now()
    )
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
    imageUrl: z.null(),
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

export type UpdateMe = z.infer<typeof updateMeSchema>
