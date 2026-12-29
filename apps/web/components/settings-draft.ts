import { updateMeSchema, type UpdateMe } from "@workspace/shared/schemas/me"
import type { Me } from "@workspace/shared/types"

// The values shown in the form. The date of birth is DD/MM/YYYY.
export type SettingsDraft = Pick<
  Me,
  "gender" | "language" | "visibility" | "notificationsEnabled" | "interests"
> & {
  // A new picture is a data URL. `saveSettings` uploads it.
  imageUrl: string | null
  firstName: string
  lastName: string
  description: string
  customGender: string
  dateOfBirth: string
}

export type SettingsErrorField =
  | "firstName"
  | "lastName"
  | "customGender"
  | "dateOfBirth"
  | "description"
  | "interests"

export type SettingsErrors = Partial<Record<SettingsErrorField, boolean>>

function toDraft(me: Me): SettingsDraft {
  return {
    imageUrl: me.imageUrl,
    firstName: me.firstName ?? "",
    lastName: me.lastName ?? "",
    description: me.description ?? "",
    gender: me.gender,
    customGender: me.customGender ?? "",
    dateOfBirth: me.dateOfBirth?.split("-").reverse().join("/") ?? "",
    language: me.language,
    visibility: me.visibility,
    notificationsEnabled: me.notificationsEnabled,
    interests: me.interests,
  }
}

// Returns YYYY-MM-DD, null for an empty field, or text that the check refuses.
function toIsoDate(text: string): string | null {
  if (!text.trim()) return null
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim())
  return match ? `${match[3]}-${match[2]}-${match[1]}` : "invalid"
}

// Only what differs from the saved values, as PATCH /api/me takes it.
function getChanges(me: Me, values: Partial<SettingsDraft>): UpdateMe {
  const saved = toDraft(me)
  const draft = { ...saved, ...values }
  const changes: UpdateMe = {}

  // `saveSettings` adds a new picture after its upload.
  if (draft.imageUrl === null && saved.imageUrl) changes.imageUrl = null

  const firstName = draft.firstName.trim()
  const lastName = draft.lastName.trim()
  if (firstName !== saved.firstName) changes.firstName = firstName
  if (lastName !== saved.lastName) changes.lastName = lastName
  if (draft.description !== saved.description) {
    changes.description = draft.description
  }

  const customGender =
    draft.gender === "custom" ? draft.customGender.trim() : ""
  if (draft.gender !== saved.gender || customGender !== saved.customGender) {
    changes.gender = draft.gender
    if (draft.gender === "custom") {
      changes.customGender = customGender || null
    }
  }

  if (draft.dateOfBirth.trim() !== saved.dateOfBirth) {
    changes.dateOfBirth = toIsoDate(draft.dateOfBirth)
  }
  if (draft.language !== saved.language) changes.language = draft.language
  if (draft.visibility !== saved.visibility) {
    changes.visibility = draft.visibility
  }
  if (draft.notificationsEnabled !== saved.notificationsEnabled) {
    changes.notificationsEnabled = draft.notificationsEnabled
  }
  const sorted = (list: string[]) => JSON.stringify([...list].sort())
  if (sorted(draft.interests) !== sorted(saved.interests)) {
    changes.interests = draft.interests
  }
  return changes
}

// The same check the endpoint runs.
function getErrors(changes: UpdateMe): SettingsErrors {
  const result = updateMeSchema.safeParse(changes)
  if (result.success) return {}
  return Object.fromEntries(
    result.error.issues.map((issue) => [issue.path[0], true])
  )
}

// Puts the saved values back, but keeps a newer choice made while saving.
function undoValues(
  draft: SettingsDraft,
  values: Partial<SettingsDraft>,
  me: Me
): SettingsDraft {
  const saved = toDraft(me)
  const keys = Object.keys(values) as (keyof SettingsDraft)[]
  const failed = keys.filter((key) => draft[key] === values[key])
  return {
    ...draft,
    ...Object.fromEntries(failed.map((key) => [key, saved[key]])),
  }
}

export { getChanges, getErrors, toDraft, undoValues }
