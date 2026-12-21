"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import type { Me } from "@workspace/shared/types"
import { Button } from "@workspace/ui/components/button"
import { DialogClose } from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"
import {
  getChanges,
  getErrors,
  toDraft,
  type SettingsDraft,
} from "@/components/settings-draft"
import {
  SettingsLanguageTab,
  SettingsNotificationTab,
  SettingsPrivacyTab,
} from "@/components/settings-preference-tabs"
import { SettingsProfileTab } from "@/components/settings-profile-tab"
import { SettingsSecurityTab } from "@/components/settings-security-tab"
import { SettingsTabs, type SettingsTab } from "@/components/settings-tabs"
import { uploadPicture } from "@/components/settings-upload"
import { useText } from "@/components/text-provider"
import { saveLanguageCookie } from "@/lib/language-cookie"

function SettingsForm({ me }: { me: Me }) {
  const text = useText().settings
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile")
  const [saved, setSaved] = useState(me)
  const [draft, setDraft] = useState(() => toDraft(me))
  const [status, setStatus] = useState<
    "saving" | "saved" | "failed" | "uploadFailed"
  >()
  const [checked, setChecked] = useState(false)

  const changes = getChanges(saved, draft)
  const newPicture = draft.imageUrl?.startsWith("data:") ? draft.imageUrl : null
  const changed = Object.keys(changes).length > 0 || newPicture !== null
  // Errors show after the first try to save, then update while typing.
  const errors = checked ? getErrors(changes) : {}

  function change(values: Partial<SettingsDraft>) {
    setDraft((prev) => ({ ...prev, ...values }))
    setStatus(undefined)
  }

  async function save() {
    setChecked(true)
    // Only fields on the profile tab can be wrong.
    if (Object.keys(getErrors(changes)).length > 0) {
      setActiveTab("profile")
      return
    }
    setStatus("saving")
    let imageUrl: string | undefined
    if (newPicture) {
      const uploaded = await uploadPicture(newPicture)
      if (!uploaded) return setStatus("uploadFailed")
      imageUrl = uploaded
    }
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
      if (!response.ok) return setStatus("failed")
      next = await response.json()
    } catch {
      return setStatus("failed")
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
      <div className="flex min-h-0 flex-1">
        <SettingsTabs active={activeTab} onSelect={setActiveTab} />

        <fieldset
          disabled={status === "saving"}
          className="min-w-0 flex-1 overflow-y-auto px-8 py-6"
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
          {activeTab === "security" && <SettingsSecurityTab />}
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

      <div className="flex items-center justify-end gap-2 border-t border-black/[0.07] px-8 py-4">
        <p
          role="status"
          className={cn(
            "mr-auto text-[13px] text-am-secondary-label",
            (status === "failed" || status === "uploadFailed") &&
              "text-destructive"
          )}
        >
          {status === "saved" && text.saved}
          {status === "failed" && text.saveFailed}
          {status === "uploadFailed" && text.uploadFailed}
        </p>
        <DialogClose render={<Button type="button" variant="outline" />}>
          {text.close}
        </DialogClose>
        <Button
          type="button"
          variant="secondary"
          disabled={!changed || status === "saving"}
          onClick={save}
        >
          {text.save}
        </Button>
      </div>
    </>
  )
}

export { SettingsForm }
