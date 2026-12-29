import Link from "next/link"

import { MAX_NAME_LENGTH } from "@workspace/shared/schemas/limits"
import { MAX_DESCRIPTION_LENGTH } from "@workspace/shared/schemas/me"
import { buttonVariants } from "@workspace/ui/components/button"
import { DialogClose } from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Textarea } from "@workspace/ui/components/textarea"
import { cn } from "@workspace/ui/lib/utils"
import type { SettingsDraft, SettingsErrors } from "@/components/settings-draft"
import { FIELD_CLASS, SettingsError } from "@/components/settings-field"
import { SettingsGenderField } from "@/components/settings-gender-field"
import { SettingsInterestsField } from "@/components/settings-interests-field"
import { SettingsProfilePictureField } from "@/components/settings-profile-picture-field"
import { useText } from "@/components/text-provider"

function SettingsProfileTab({
  hidden,
  userId,
  email,
  draft,
  errors,
  onType,
  onPick,
}: {
  hidden?: boolean
  userId: string
  email: string
  draft: SettingsDraft
  errors: SettingsErrors
  onType: (values: Partial<SettingsDraft>) => void
  onPick: (values: Partial<SettingsDraft>) => Promise<boolean>
}) {
  const text = useText().settings

  return (
    <div hidden={hidden} className="flex flex-col gap-5">
      <h3 className="text-[15px] font-semibold text-am-label">
        {text.personalInfo}
      </h3>

      <SettingsProfilePictureField
        value={draft.imageUrl}
        onChange={(imageUrl) => onPick({ imageUrl })}
      />

      <label className="flex flex-col gap-1.5">
        <span className="text-[14px] font-medium text-am-label">
          {text.name}
        </span>
        <Input
          value={draft.name}
          onValueChange={(name) => onType({ name })}
          placeholder={text.name}
          aria-label={text.name}
          aria-invalid={errors.name}
          className={FIELD_CLASS}
        />
        <SettingsError
          message={
            errors.name
              ? text.nameError.replace("{max}", String(MAX_NAME_LENGTH))
              : undefined
          }
        />
      </label>

      <div className="flex flex-col gap-1.5">
        <span className="text-[14px] font-medium text-am-label">
          {text.email}
        </span>
        <span className="text-[14px] text-am-secondary-label">{email}</span>
      </div>

      <SettingsGenderField
        draft={draft}
        errors={errors}
        onType={onType}
        onPick={onPick}
      />

      <label className="flex flex-col gap-1.5">
        <span className="text-[14px] font-medium text-am-label">
          {text.dateOfBirth}
        </span>
        <Input
          value={draft.dateOfBirth}
          onValueChange={(dateOfBirth) => onType({ dateOfBirth })}
          placeholder={text.datePlaceholder}
          aria-label={text.dateOfBirth}
          aria-invalid={errors.dateOfBirth}
          className={FIELD_CLASS}
        />
        <SettingsError
          message={errors.dateOfBirth ? text.dateError : undefined}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-[14px] font-medium text-am-label">
          {text.description}
        </span>
        <Textarea
          value={draft.description}
          onChange={(e) => onType({ description: e.target.value })}
          maxLength={MAX_DESCRIPTION_LENGTH}
          placeholder={text.descriptionPlaceholder}
          aria-label={text.description}
          aria-invalid={errors.description}
          rows={3}
          className={`${FIELD_CLASS} h-auto py-2.5`}
        />
        <SettingsError
          message={errors.description ? text.descriptionError : undefined}
        />
        <span className="self-end text-[12px] text-am-secondary-label">
          {draft.description.length}/{MAX_DESCRIPTION_LENGTH}
        </span>
      </label>

      <SettingsInterestsField
        value={draft.interests}
        invalid={errors.interests}
        onChange={(interests) => onPick({ interests })}
      />

      <DialogClose
        nativeButton={false}
        render={<Link href={`/user/${userId}`} />}
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "h-9 self-start rounded-full bg-white px-4 text-[13.5px] font-semibold text-am-label"
        )}
      >
        {text.preview}
      </DialogClose>
    </div>
  )
}

export { SettingsProfileTab }
