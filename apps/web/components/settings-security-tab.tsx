import { Input } from "@workspace/ui/components/input"
import { FIELD_CLASS } from "@/components/settings-profile-tab"

const PASSWORD_FIELDS = [
  { label: "Current password", autoComplete: "current-password" },
  { label: "New password", autoComplete: "new-password" },
  { label: "Confirm new password", autoComplete: "new-password" },
]

function SettingsSecurityTab() {
  return (
    <div className="flex flex-col gap-5">
      <h3 className="text-[15px] font-semibold text-am-label">
        Change Password
      </h3>

      {PASSWORD_FIELDS.map((field) => (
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
