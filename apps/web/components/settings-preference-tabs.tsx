import { ChevronDown } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { SelectMenu } from "@/components/select-menu"
import type { SettingsDraft } from "@/components/settings-draft"
import { FIELD_CLASS } from "@/components/settings-field"
import { useText } from "@/components/text-provider"

type TabProps = {
  draft: SettingsDraft
  onChange: (values: Partial<SettingsDraft>) => void
}

function SettingsLanguageTab({ draft, onChange }: TabProps) {
  const text = useText().settings
  const values = Object.keys(text.languages) as SettingsDraft["language"][]

  return (
    <div className="flex flex-col gap-5">
      <h3 className="text-[15px] font-semibold text-am-label">
        {text.displayLanguage}
      </h3>
      <div className="flex flex-col gap-1.5">
        <span className="text-[14px] font-medium text-am-label">
          {text.language}
        </span>
        <SelectMenu
          value={text.languages[draft.language]}
          options={values.map((value) => text.languages[value])}
          onChange={(name) =>
            onChange({
              language: values.find((value) => text.languages[value] === name)!,
            })
          }
          contentClassName="w-[var(--anchor-width)]"
          trigger={
            <button
              type="button"
              aria-label={text.language}
              className={`${FIELD_CLASS} flex w-full items-center justify-between`}
            >
              {text.languages[draft.language]}
              <ChevronDown
                className="size-4 shrink-0 text-am-secondary-label"
                strokeWidth={2.2}
              />
            </button>
          }
        />
      </div>
    </div>
  )
}

function SettingsPrivacyTab({ draft, onChange }: TabProps) {
  const { settings: text, visibility } = useText()
  const values = Object.keys(visibility) as SettingsDraft["visibility"][]

  return (
    <div className="flex flex-col gap-1">
      <h3 className="text-[15px] font-semibold text-am-label">
        {text.profileVisibility}
      </h3>
      <div className="flex items-center justify-between gap-4 py-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-[14px] font-medium text-am-label">
            {text.whoCanSee}
          </span>
          <span className="text-[12.5px] text-am-secondary-label">
            {visibility[draft.visibility]}
          </span>
        </div>
        <SelectMenu
          value={visibility[draft.visibility]}
          options={values.map((value) => visibility[value])}
          onChange={(name) =>
            onChange({
              visibility: values.find((value) => visibility[value] === name)!,
            })
          }
          contentClassName="w-36"
          trigger={
            <Button
              type="button"
              variant="ghost"
              aria-label={text.whoCanSee}
              className="h-8 shrink-0 gap-1 rounded-full bg-am-fill px-3 text-[13px] font-medium text-am-label hover:bg-am-fill aria-expanded:bg-am-fill"
            >
              {visibility[draft.visibility]}
              <ChevronDown className="size-3.5" strokeWidth={2.4} />
            </Button>
          }
        />
      </div>
    </div>
  )
}

function SettingsNotificationTab({ draft, onChange }: TabProps) {
  const text = useText().settings

  return (
    <label className="flex items-center justify-between gap-4 py-3">
      <span className="flex flex-col gap-0.5">
        <span className="text-[14px] font-medium text-am-label">
          {text.notifications}
        </span>
        <span className="text-[12.5px] text-am-secondary-label">
          {text.notificationsHint}
        </span>
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-label={text.notifications}
        checked={draft.notificationsEnabled}
        onChange={(e) => onChange({ notificationsEnabled: e.target.checked })}
        className="size-5 shrink-0 accent-am-brand"
      />
    </label>
  )
}

export { SettingsLanguageTab, SettingsNotificationTab, SettingsPrivacyTab }
