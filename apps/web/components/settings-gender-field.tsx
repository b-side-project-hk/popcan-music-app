import { ChevronDown } from "lucide-react"

import { MAX_CUSTOM_GENDER_LENGTH } from "@workspace/shared/schemas/me"
import { Input } from "@workspace/ui/components/input"
import { SelectMenu } from "@/components/select-menu"
import type { SettingsDraft, SettingsErrors } from "@/components/settings-draft"
import { FIELD_CLASS, SettingsError } from "@/components/settings-field"
import { useText } from "@/components/text-provider"

function SettingsGenderField({
  draft,
  errors,
  onType,
  onPick,
}: {
  draft: SettingsDraft
  errors: SettingsErrors
  onType: (values: Partial<SettingsDraft>) => void
  onPick: (values: Partial<SettingsDraft>) => void
}) {
  const text = useText().settings
  const values = Object.keys(text.genders) as SettingsDraft["gender"][]

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[14px] font-medium text-am-label">
        {text.gender}
      </span>
      <SelectMenu
        value={text.genders[draft.gender]}
        options={values.map((value) => text.genders[value])}
        onChange={(name) => {
          const gender = values.find((value) => text.genders[value] === name)!
          // Only "Custom" keeps its text.
          onPick(
            gender === "custom" ? { gender } : { gender, customGender: "" }
          )
        }}
        contentClassName="w-[var(--anchor-width)]"
        trigger={
          <button
            type="button"
            aria-label={text.gender}
            className={`${FIELD_CLASS} flex w-full items-center justify-between`}
          >
            {text.genders[draft.gender]}
            <ChevronDown
              className="size-4 shrink-0 text-am-secondary-label"
              strokeWidth={2.2}
            />
          </button>
        }
      />
      {draft.gender === "custom" && (
        <Input
          value={draft.customGender}
          onValueChange={(customGender) =>
            onType({ gender: "custom", customGender })
          }
          placeholder={text.customGender}
          aria-label={text.customGender}
          aria-invalid={errors.customGender}
          className={FIELD_CLASS}
        />
      )}
      <SettingsError
        message={
          errors.customGender
            ? text.customGenderError.replace(
                "{max}",
                String(MAX_CUSTOM_GENDER_LENGTH)
              )
            : undefined
        }
      />
    </div>
  )
}

export { SettingsGenderField }
