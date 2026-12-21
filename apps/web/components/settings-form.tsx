"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import type { Me } from "@workspace/shared/types"
import {
  getChanges,
  getErrors,
  toDraft,
  type SettingsDraft,
} from "@/components/settings-draft"
import { SettingsFooter, type SaveStatus } from "@/components/settings-footer"
import {
  changePassword,
  EMPTY_PASSWORD,
  getPasswordErrors,
  type PasswordDraft,
  type PasswordErrors,
} from "@/components/settings-password"
import {
  SettingsLanguageTab,
  SettingsNotificationTab,
  SettingsPrivacyTab,
} from "@/components/settings-preference-tabs"
import { SettingsProfileTab } from "@/components/settings-profile-tab"
import { SettingsSecurityTab } from "@/components/settings-security-tab"
import { SettingsTabs, type SettingsTab } from "@/components/settings-tabs"
import { uploadPicture } from "@/components/settings-upload"
import { saveLanguageCookie } from "@/lib/language-cookie"

function SettingsForm({
  me,
  initialTab = "profile",
}: {
  me: Me
  initialTab?: SettingsTab
}) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState(initialTab)
  const [saved, setSaved] = useState(me)
  const [draft, setDraft] = useState(() => toDraft(me))
  const [status, setStatus] = useState<SaveStatus>()
  const [checked, setChecked] = useState(false)
  const [password, setPassword] = useState(EMPTY_PASSWORD)
  const [passwordErrors, setPasswordErrors] = useState<PasswordErrors>({})

  const changes = getChanges(saved, draft)
  const newPicture = draft.imageUrl?.startsWith("data:") ? draft.imageUrl : null
  const profileChanged = Object.keys(changes).length > 0 || newPicture !== null
  const passwordChanged = Object.values(password).some(Boolean)
  // Errors show after the first try to save, then update while typing.
  const errors = checked ? getErrors(changes) : {}

  function change(values: Partial<SettingsDraft>) {
    setDraft((prev) => ({ ...prev, ...values }))
    setStatus(undefined)
  }

  function changePasswordDraft(values: Partial<PasswordDraft>) {
    setPassword((prev) => ({ ...prev, ...values }))
    setPasswordErrors({})
    setStatus(undefined)
  }

  function showPasswordErrors(errors: PasswordErrors) {
    setPasswordErrors(errors)
    setActiveTab("security")
    setStatus(undefined)
  }

  async function save() {
    setChecked(true)
    if (Object.keys(getErrors(changes)).length > 0) {
      setActiveTab("profile")
      return
    }
    if (passwordChanged) {
      const errors = getPasswordErrors(password)
      if (Object.keys(errors).length > 0) return showPasswordErrors(errors)
    }
    setStatus("saving")
    let imageUrl: string | undefined
    if (newPicture) {
      const uploaded = await uploadPicture(newPicture)
      if (!uploaded) return setStatus("uploadFailed")
      imageUrl = uploaded
    }
    if (passwordChanged) {
      const errors = await changePassword(password)
      if (errors === "failed") return setStatus("saveFailed")
      if (errors) return showPasswordErrors(errors)
      setPassword(EMPTY_PASSWORD)
      if (!profileChanged) return setStatus("saved")
    }
    const failed = passwordChanged ? "passwordSavedOnly" : "saveFailed"
    let next: Me
    try {
      const response = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...changes,
          imageUrl: imageUrl ?? changes.imageUrl,
        }),
      })
      if (!response.ok) return setStatus(failed)
      next = await response.json()
    } catch {
      return setStatus(failed)
    }
    setSaved(next)
    setDraft(toDraft(next))
    setChecked(false)
    setStatus("saved")
    // Reloads the server data, so every page shows the new values.
    router.refresh()
    // Last, because the changes are saved even if the cookie cannot be set.
    if (changes.language) await saveLanguageCookie(next.language)
  }

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <SettingsTabs active={activeTab} onSelect={setActiveTab} />

        <fieldset
          disabled={status === "saving"}
          className="min-h-0 min-w-0 flex-1 overflow-y-auto px-4 py-4 sm:px-8 sm:py-6"
        >
          {/* Stays mounted, so the crop is kept when the user switches tabs. */}
          <SettingsProfileTab
            hidden={activeTab !== "profile"}
            userId={saved.id}
            email={saved.email}
            draft={draft}
            errors={errors}
            onChange={change}
          />
          {activeTab === "security" && (
            <SettingsSecurityTab
              signInMethods={saved.signInMethods}
              password={password}
              errors={passwordErrors}
              onPasswordChange={changePasswordDraft}
              onPasswordCreated={() =>
                setSaved((prev) => ({
                  ...prev,
                  signInMethods: ["password", ...prev.signInMethods],
                }))
              }
            />
          )}
          {activeTab === "preference" && (
            <SettingsLanguageTab draft={draft} onChange={change} />
          )}
          {activeTab === "privacy" && (
            <SettingsPrivacyTab draft={draft} onChange={change} />
          )}
          {activeTab === "notification" && (
            <SettingsNotificationTab draft={draft} onChange={change} />
          )}
        </fieldset>
      </div>

      <SettingsFooter
        status={status}
        canSave={profileChanged || passwordChanged}
        onSave={save}
      />
    </>
  )
}

export { SettingsForm }
