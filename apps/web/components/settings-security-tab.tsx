import { Input } from "@workspace/ui/components/input"
import { FIELD_CLASS } from "@/components/settings-field"
import { useText } from "@/components/text-provider"

function SettingsSecurityTab() {
  const text = useText().settings
  const fields = [
    { label: text.currentPassword, autoComplete: "current-password" },
    { label: text.newPassword, autoComplete: "new-password" },
    { label: text.confirmPassword, autoComplete: "new-password" },
  ]

  return (
    <div className="flex flex-col gap-5">
      <h3 className="text-[15px] font-semibold text-am-label">
        {text.changePassword}
      </h3>

      {fields.map((field) => (
        <label key={field.label} className="flex flex-col gap-1.5">
          <span className="text-[14px] font-medium text-am-label">
            {field.label}
          </span>
          <Input
            type="password"
            autoComplete={field.autoComplete}
            className={FIELD_CLASS}
          />
        </label>
      ))}
    </div>
  )
}

export { SettingsSecurityTab }
