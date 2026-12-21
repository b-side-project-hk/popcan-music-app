import { Input } from "@workspace/ui/components/input"
import { FIELD_CLASS, SettingsError } from "@/components/settings-field"

function SettingsPasswordInput({
  label,
  autoComplete,
  value,
  error,
  onChange,
}: {
  label: string
  autoComplete: "current-password" | "new-password"
  value: string
  error?: string
  onChange: (value: string) => void
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex flex-col gap-1.5">
        <span className="text-[14px] font-medium text-am-label">{label}</span>
        <Input
          type="password"
          autoComplete={autoComplete}
          value={value}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
          className={FIELD_CLASS}
        />
      </label>
      <SettingsError message={error} />
    </div>
  )
}

export { SettingsPasswordInput }
