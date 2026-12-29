import {
  getPasswordMessage,
  type PasswordDraft,
  type PasswordErrors,
} from "@/components/settings-password"
import { SettingsPasswordInput } from "@/components/settings-password-input"
import { useText } from "@/components/text-provider"

function SettingsPasswordFields({
  draft,
  errors,
  onChange,
}: {
  draft: PasswordDraft
  errors: PasswordErrors
  onChange: (values: Partial<PasswordDraft>) => void
}) {
  const text = useText()
  const fields = [
    { name: "current", label: text.settings.currentPassword },
    { name: "next", label: text.settings.newPassword },
    { name: "confirm", label: text.settings.confirmPassword },
  ] as const

  return fields.map(({ name, label }) => (
    <SettingsPasswordInput
      key={name}
      label={label}
      autoComplete={name === "current" ? "current-password" : "new-password"}
      value={draft[name]}
      error={getPasswordMessage(text, errors[name])}
      onChange={(value) => onChange({ [name]: value })}
    />
  ))
}

export { SettingsPasswordFields }
