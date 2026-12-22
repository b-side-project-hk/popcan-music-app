import type { Text } from "@workspace/shared/i18n"
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
} from "@workspace/shared/schemas/limits"
import { authClient } from "@/lib/auth-client"

export type PasswordDraft = { current: string; next: string; confirm: string }

export type PasswordError =
  | "wrongPassword"
  | "passwordMismatch"
  | "passwordTooShort"
  | "passwordTooLong"
  | "passwordWeak"
  | "tooManyTries"

export type PasswordErrors = Partial<Record<keyof PasswordDraft, PasswordError>>

const EMPTY_PASSWORD: PasswordDraft = { current: "", next: "", confirm: "" }

function getLengthError(password: string): PasswordError | undefined {
  if (password.length < MIN_PASSWORD_LENGTH) return "passwordTooShort"
  if (password.length > MAX_PASSWORD_LENGTH) return "passwordTooLong"
}

function getPasswordErrors(draft: PasswordDraft): PasswordErrors {
  const errors: PasswordErrors = {}
  if (!draft.current) errors.current = "wrongPassword"
  const lengthError = getLengthError(draft.next)
  if (lengthError) errors.next = lengthError
  if (draft.next !== draft.confirm) errors.confirm = "passwordMismatch"
  return errors
}

// Returns null when the password is changed.
async function changePassword(
  draft: PasswordDraft
): Promise<PasswordErrors | "failed" | null> {
  try {
    const { error } = await authClient.changePassword({
      currentPassword: draft.current,
      newPassword: draft.next,
    })
    if (!error) return null
    if (error.status === 429) return { current: "tooManyTries" }
    if (error.code === "INVALID_PASSWORD") return { current: "wrongPassword" }
    if (error.code === "PASSWORD_COMPROMISED") return { next: "passwordWeak" }
    return "failed"
  } catch {
    return "failed"
  }
}

function getPasswordMessage(text: Text, error?: PasswordError) {
  if (!error) return undefined
  if (error === "wrongPassword" || error === "passwordMismatch") {
    return text.settings[error]
  }
  return text.signIn[error]
    .replace("{min}", String(MIN_PASSWORD_LENGTH))
    .replace("{max}", String(MAX_PASSWORD_LENGTH))
}

export {
  changePassword,
  EMPTY_PASSWORD,
  getLengthError,
  getPasswordErrors,
  getPasswordMessage,
}
