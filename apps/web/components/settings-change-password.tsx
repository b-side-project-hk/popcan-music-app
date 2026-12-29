import { useState } from "react"

import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog"
import { useToast } from "@/components/feedback-provider"
import { SettingsError } from "@/components/settings-field"
import {
  changePassword,
  EMPTY_PASSWORD,
  getPasswordErrors,
  type PasswordErrors,
} from "@/components/settings-password"
import { SettingsPasswordFields } from "@/components/settings-password-fields"
import { useText } from "@/components/text-provider"

// Mounted only while the popup is open, so "Cancel" drops the passwords.
function ChangePasswordForm({ onChanged }: { onChanged: () => void }) {
  const text = useText().settings
  const [draft, setDraft] = useState(EMPTY_PASSWORD)
  const [errors, setErrors] = useState<PasswordErrors>({})
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setFailed(false)
    const draftErrors = getPasswordErrors(draft)
    setErrors(draftErrors)
    if (Object.keys(draftErrors).length > 0) return
    setBusy(true)
    const result = await changePassword(draft)
    if (!result) return onChanged()
    if (result === "failed") setFailed(true)
    else setErrors(result)
    setBusy(false)
  }

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-5 px-4 pb-4 sm:px-6 sm:pb-6"
    >
      <SettingsPasswordFields
        draft={draft}
        errors={errors}
        onChange={(values) => {
          setDraft((prev) => ({ ...prev, ...values }))
          setErrors({})
          setFailed(false)
        }}
      />
      <SettingsError message={failed ? text.passwordFailed : undefined} />
      <div className="flex justify-end gap-2">
        <DialogClose render={<Button type="button" variant="outline" />}>
          {text.cancel}
        </DialogClose>
        <Button
          type="submit"
          disabled={busy || !Object.values(draft).every(Boolean)}
        >
          {text.confirm}
        </Button>
      </div>
    </form>
  )
}

function SettingsChangePassword() {
  const text = useText().settings
  const showToast = useToast()
  const [open, setOpen] = useState(false)

  return (
    <section className="flex flex-col items-start gap-3">
      <h3 className="text-[15px] font-semibold text-am-label">
        {text.password}
      </h3>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button type="button" variant="secondary" />}>
          {text.changePassword}
        </DialogTrigger>
        <DialogContent dimParent className="w-[calc(100vw-2rem)] max-w-md">
          <DialogTitle className="px-4 py-3 text-[18px] sm:px-6 sm:py-4">
            {text.changePassword}
          </DialogTitle>
          <ChangePasswordForm
            onChanged={() => {
              setOpen(false)
              showToast(text.passwordChanged)
            }}
          />
        </DialogContent>
      </Dialog>
    </section>
  )
}

export { SettingsChangePassword }
