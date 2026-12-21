import type { Me } from "@workspace/shared/types"
import { SettingsChangePassword } from "@/components/settings-change-password"
import { SettingsCreatePassword } from "@/components/settings-create-password"
import { SettingsDeleteAccount } from "@/components/settings-delete-account"
import { SettingsGoogle } from "@/components/settings-google"
import type {
  PasswordDraft,
  PasswordErrors,
} from "@/components/settings-password"
import { useText } from "@/components/text-provider"

function SettingsSecurityTab({
  signInMethods,
  password,
  errors,
  onPasswordChange,
  onPasswordCreated,
}: {
  signInMethods: Me["signInMethods"]
  password: PasswordDraft
  errors: PasswordErrors
  onPasswordChange: (values: Partial<PasswordDraft>) => void
  onPasswordCreated: () => void
}) {
  const text = useText().settings
  const hasPassword = signInMethods.includes("password")
  const hasGoogle = signInMethods.includes("google")

  return (
    <div className="flex flex-col gap-8">
      {hasPassword ? (
        <>
          <SettingsChangePassword
            draft={password}
            errors={errors}
            onChange={onPasswordChange}
          />
          <SettingsGoogle isOn={hasGoogle} />
        </>
      ) : (
        <section className="flex flex-col gap-3">
          {hasGoogle && (
            <p className="text-[14px] font-medium text-am-label">
              {text.signInMethod}
            </p>
          )}
          <SettingsCreatePassword onCreated={onPasswordCreated} />
        </section>
      )}
      <SettingsDeleteAccount hasPassword={hasPassword} />
    </div>
  )
}

export { SettingsSecurityTab }
