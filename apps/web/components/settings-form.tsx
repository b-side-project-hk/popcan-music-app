"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"

import { getText } from "@workspace/shared/i18n"
import type { Me } from "@workspace/shared/types"
import { useToast } from "@/components/feedback-provider"
import {
  getChanges,
  getErrors,
  toDraft,
  undoValues,
  type SettingsDraft,
  type SettingsErrors,
} from "@/components/settings-draft"
import {
  SettingsLanguageTab,
  SettingsNotificationTab,
  SettingsPrivacyTab,
} from "@/components/settings-preference-tabs"
import { SettingsProfileTab } from "@/components/settings-profile-tab"
import { saveSettings } from "@/components/settings-save"
import { SettingsSecurityTab } from "@/components/settings-security-tab"
import { SettingsTabs, type SettingsTab } from "@/components/settings-tabs"
import { useText } from "@/components/text-provider"
import { saveLanguageCookie } from "@/lib/language-cookie"

// A choice saves at once, and typed text when the user leaves the field.
function SettingsForm({
  me,
  initialTab = "profile",
}: {
  me: Me
  initialTab?: SettingsTab
}) {
  const router = useRouter()
  const text = useText().settings
  const showToast = useToast()
  const [activeTab, setActiveTab] = useState(initialTab)
  const [draft, setDraft] = useState(() => toDraft(me))
  const [errors, setErrors] = useState<SettingsErrors>({})
  const [signInMethods, setSignInMethods] = useState(me.signInMethods)
  const saved = useRef(me)
  const lastWrite = useRef<Promise<unknown>>(Promise.resolve())
  const typed = useRef<Partial<SettingsDraft>>({})
  const flush = useRef<(() => void) | null>(null)

  // Closing the popup with Escape does not always blur the field.
  useEffect(() => () => flush.current?.(), [])

  function show(values: Partial<SettingsDraft>) {
    setDraft((prev) => ({ ...prev, ...values }))
    const noErrors = Object.keys(values).map((key) => [key, false])
    setErrors((prev) => ({ ...prev, ...Object.fromEntries(noErrors) }))
  }

  async function write(values: Partial<SettingsDraft>): Promise<boolean> {
    const before = saved.current
    const result = await saveSettings(before, values)
    if (typeof result === "string") {
      showToast(text[result])
      return false
    }
    if (result === before) return true
    saved.current = result
    // The language may have just changed.
    showToast(getText(result.language).settings.saved)
    // Reloads the server data, so every page shows the new values.
    router.refresh()
    // Last, because the changes are saved even if the cookie cannot be set.
    if (result.language !== before.language) {
      await saveLanguageCookie(result.language)
    }
    return true
  }

  async function save(values: Partial<SettingsDraft>): Promise<boolean> {
    const newErrors = getErrors(getChanges(saved.current, values))
    if (Object.keys(newErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...newErrors }))
      return false
    }
    // One at a time, so the last change always wins.
    const result = lastWrite.current.then(() => write(values))
    lastWrite.current = result.catch(() => {})
    return result
  }

  function type(values: Partial<SettingsDraft>) {
    show(values)
    typed.current = { ...typed.current, ...values }
    flush.current = () => {
      flush.current = null
      save(typed.current)
      typed.current = {}
    }
  }

  async function pick(values: Partial<SettingsDraft>): Promise<boolean> {
    show(values)
    if (await save(values)) return true
    setDraft((prev) => undoValues(prev, values, saved.current))
    return false
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col md:flex-row">
      <SettingsTabs active={activeTab} onSelect={setActiveTab} />

      <div
        onBlur={() => flush.current?.()}
        onKeyDown={({ key, target, nativeEvent }) => {
          // Enter also picks a word in Chinese input methods.
          if (key !== "Enter" || nativeEvent.isComposing) return
          if (target instanceof HTMLInputElement) flush.current?.()
        }}
        className="min-h-0 min-w-0 flex-1 overflow-y-auto px-4 py-4 sm:px-8 sm:py-6"
      >
        {/* Stays mounted, so the crop is kept when the user switches tabs. */}
        <SettingsProfileTab
          hidden={activeTab !== "profile"}
          userId={me.id}
          email={me.email}
          draft={draft}
          errors={errors}
          onType={type}
          onPick={pick}
        />
        {activeTab === "security" && (
          <SettingsSecurityTab
            signInMethods={signInMethods}
            onPasswordCreated={() =>
              setSignInMethods((prev) => ["password", ...prev])
            }
          />
        )}
        {activeTab === "preference" && (
          <SettingsLanguageTab draft={draft} onChange={pick} />
        )}
        {activeTab === "privacy" && (
          <SettingsPrivacyTab draft={draft} onChange={pick} />
        )}
        {activeTab === "notification" && (
          <SettingsNotificationTab draft={draft} onChange={pick} />
        )}
      </div>
    </div>
  )
}

export { SettingsForm }
