"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"
import { SelectMenu } from "@/components/select-menu"
import {
  FIELD_CLASS,
  SettingsProfileTab,
} from "@/components/settings-profile-tab"
import { SettingsSecurityTab } from "@/components/settings-security-tab"

const TABS = [
  "Profile",
  "Security and Sign-in",
  "Preference",
  "Privacy",
] as const

const PROFILE_VISIBILITY_OPTIONS = [
  "Public",
  "My followers",
  "Only me",
] as const
type ProfileVisibility = (typeof PROFILE_VISIBILITY_OPTIONS)[number]

const LANGUAGE_OPTIONS = ["English", "繁體中文"] as const
type Language = (typeof LANGUAGE_OPTIONS)[number]

function SettingsDialogContent() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("Profile")
  const [profileVisibility, setProfileVisibility] =
    useState<ProfileVisibility>("Public")
  const [language, setLanguage] = useState<Language>("English")

  return (
    <DialogContent className="h-[80vh] max-h-[640px] w-[90vw] max-w-3xl">
      <div className="border-b border-black/[0.07] px-8 py-6">
        <DialogTitle>Settings</DialogTitle>
      </div>

      <div className="flex min-h-0 flex-1">
        <nav className="w-[200px] shrink-0 border-r border-black/[0.07] px-4 py-5">
          <ul className="flex flex-col gap-0.5">
            {TABS.map((tab) => (
              <li key={tab}>
                <button
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "flex h-9 w-full items-center rounded-[8px] px-2.5 text-left text-[14px] font-medium transition-colors hover:bg-black/[0.045]",
                    activeTab === tab
                      ? "bg-black/[0.055] text-am-label"
                      : "text-am-label"
                  )}
                >
                  {tab}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 flex-1 overflow-y-auto px-8 py-6">
          {activeTab === "Profile" && <SettingsProfileTab />}

          {activeTab === "Security and Sign-in" && <SettingsSecurityTab />}

          {activeTab === "Preference" && (
            <div className="flex flex-col gap-5">
              <h3 className="text-[15px] font-semibold text-am-label">
                Display Language
              </h3>
              <div className="flex flex-col gap-1.5">
                <span className="text-[14px] font-medium text-am-label">
                  Language
                </span>
                <SelectMenu
                  value={language}
                  options={LANGUAGE_OPTIONS}
                  onChange={(value) => setLanguage(value as Language)}
                  contentClassName="w-[var(--anchor-width)]"
                  trigger={
                    <button
                      type="button"
                      aria-label="Language"
                      className={`${FIELD_CLASS} flex w-full items-center justify-between`}
                    >
                      {language}
                      <ChevronDown
                        className="size-4 shrink-0 text-am-secondary-label"
                        strokeWidth={2.2}
                      />
                    </button>
                  }
                />
              </div>
            </div>
          )}

          {activeTab === "Privacy" && (
            <div className="flex flex-col gap-1">
              <h3 className="text-[15px] font-semibold text-am-label">
                Profile Visibility
              </h3>
              <div className="flex items-center justify-between gap-4 py-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[14px] font-medium text-am-label">
                    Who can see my profile?
                  </span>
                  <span className="text-[12.5px] text-am-secondary-label">
                    {profileVisibility}
                  </span>
                </div>
                <SelectMenu
                  value={profileVisibility}
                  options={PROFILE_VISIBILITY_OPTIONS}
                  onChange={(value) =>
                    setProfileVisibility(value as ProfileVisibility)
                  }
                  contentClassName="w-32"
                  trigger={
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label="Who can see my profile?"
                      className="h-8 shrink-0 gap-1 rounded-full bg-am-fill px-3 text-[13px] font-medium text-am-label hover:bg-am-fill aria-expanded:bg-am-fill"
                    >
                      {profileVisibility}
                      <ChevronDown className="size-3.5" strokeWidth={2.4} />
                    </Button>
                  }
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-black/[0.07] px-8 py-4">
        <DialogClose render={<Button type="button" variant="outline" />}>
          Close
        </DialogClose>
        <Button type="button" variant="secondary" disabled>
          Save
        </Button>
      </div>
    </DialogContent>
  )
}

export { SettingsDialogContent }
