import {
  getPasswordMessage,
  type PasswordDraft,
  type PasswordErrors,
} from "@/components/settings-password"
import { SettingsPasswordInput } from "@/components/settings-password-input"
import { useText } from "@/components/text-provider"

// The popup's "Save" button saves these fields.
function SettingsChangePassword({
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

  return (
    <section className="flex flex-col gap-5">
      <h3 className="text-[15px] font-semibold text-am-label">
        {text.settings.changePassword}
      </h3>
      {fields.map(({ name, label }) => (
        <SettingsPasswordInput
          key={name}
          label={label}
          autoComplete={
            name === "current" ? "current-password" : "new-password"
          }
          value={draft[name]}
          error={getPasswordMessage(text, errors[name])}
          onChange={(value) => onChange({ [name]: value })}
        />
      ))}
    </section>
  )
}

export { SettingsChangePassword }
