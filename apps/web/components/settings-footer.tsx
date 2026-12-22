import { Button } from "@workspace/ui/components/button"
import { DialogClose } from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"
import { useText } from "@/components/text-provider"

export type SaveStatus =
  | "saving"
  | "saved"
  | "saveFailed"
  | "uploadFailed"
  | "passwordSavedOnly"

function SettingsFooter({
  status,
  canSave,
  onSave,
}: {
  status?: SaveStatus
  canSave: boolean
  onSave: () => void
}) {
  const text = useText().settings

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-black/[0.07] px-4 py-3 sm:px-8 sm:py-4">
      <p
        role="status"
        className={cn(
          "mr-auto text-[13px] text-am-secondary-label",
          status !== "saved" && "text-destructive"
        )}
      >
        {status && status !== "saving" && text[status]}
      </p>
      <DialogClose render={<Button type="button" variant="outline" />}>
        {text.close}
      </DialogClose>
      <Button
        type="button"
        variant="secondary"
        disabled={!canSave || status === "saving"}
        onClick={onSave}
      >
        {text.save}
      </Button>
    </div>
  )
}

export { SettingsFooter }
