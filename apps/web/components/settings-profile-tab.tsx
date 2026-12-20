"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronDown } from "lucide-react"

import { CURRENT_USER, CURRENT_USER_EMAIL } from "@workspace/shared/mock-data"
import { buttonVariants } from "@workspace/ui/components/button"
import { DialogClose } from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Textarea } from "@workspace/ui/components/textarea"
import { cn } from "@workspace/ui/lib/utils"
import { SelectMenu } from "@/components/select-menu"
import { SettingsInterestsField } from "@/components/settings-interests-field"
import { SettingsProfilePictureField } from "@/components/settings-profile-picture-field"

const GENDER_OPTIONS = [
  "Female",
  "Male",
  "Custom",
  "Prefer not to say",
] as const
type Gender = (typeof GENDER_OPTIONS)[number]

const DESCRIPTION_MAX_LENGTH = 250

const FIELD_CLASS =
  "h-11 rounded-lg border-none bg-am-fill px-3.5 text-[14px] text-am-label shadow-none placeholder:text-am-secondary-label focus-visible:ring-0"

function SettingsProfileTab() {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [gender, setGender] = useState<Gender>("Prefer not to say")
  const [dateOfBirth, setDateOfBirth] = useState("")
  const [description, setDescription] = useState("")

  return (
    <div className="flex flex-col gap-5">
      <h3 className="text-[15px] font-semibold text-am-label">
        Personal Information
      </h3>

      <SettingsProfilePictureField />

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-[14px] font-medium text-am-label">
            First name
          </span>
          <Input
            value={firstName}
            onValueChange={setFirstName}
            placeholder="First name"
            aria-label="First name"
            className={FIELD_CLASS}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[14px] font-medium text-am-label">
            Last name
          </span>
          <Input
            value={lastName}
            onValueChange={setLastName}
            placeholder="Last name"
            aria-label="Last name"
            className={FIELD_CLASS}
          />
        </label>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-[14px] font-medium text-am-label">Email</span>
        <span className="text-[14px] text-am-secondary-label">
          {CURRENT_USER_EMAIL}
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-[14px] font-medium text-am-label">Gender</span>
        <SelectMenu
          value={gender}
          options={GENDER_OPTIONS}
          onChange={(value) => setGender(value as Gender)}
          contentClassName="w-[var(--anchor-width)]"
          trigger={
            <button
              type="button"
              aria-label="Gender"
              className={`${FIELD_CLASS} flex w-full items-center justify-between`}
            >
              {gender}
              <ChevronDown
                className="size-4 shrink-0 text-am-secondary-label"
                strokeWidth={2.2}
              />
            </button>
          }
        />
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-[14px] font-medium text-am-label">
          Date of birth
        </span>
        <Input
          value={dateOfBirth}
          onValueChange={setDateOfBirth}
          placeholder="DD/MM/YYYY"
          aria-label="Date of birth"
          className={FIELD_CLASS}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-[14px] font-medium text-am-label">
          Description
        </span>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={DESCRIPTION_MAX_LENGTH}
          placeholder="Tell people a bit about yourself"
          aria-label="Description"
          rows={3}
          className={`${FIELD_CLASS} h-auto py-2.5`}
        />
        <span className="self-end text-[12px] text-am-secondary-label">
          {description.length}/{DESCRIPTION_MAX_LENGTH}
        </span>
      </label>

      <SettingsInterestsField />

      <DialogClose
        nativeButton={false}
        render={<Link href={`/user/${CURRENT_USER.id}`} />}
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "h-9 self-start rounded-full bg-white px-4 text-[13.5px] font-semibold text-am-label"
        )}
      >
        Preview my profile
      </DialogClose>
    </div>
  )
}

export { FIELD_CLASS, SettingsProfileTab }
