import { Button } from "@workspace/ui/components/button"
import { useText } from "@/components/text-provider"

function ReviewPanelFooter({
  error,
  canSave,
  canPublish,
  onSave,
  onPublish,
}: {
  // "close" means saving failed while closing the panel.
  error: "save" | "close" | null
  canSave: boolean
  canPublish: boolean
  onSave: () => void
  onPublish: () => void
}) {
  const text = useText().writeReview

  return (
    <div className="flex w-full flex-wrap items-center justify-end gap-2">
      {error ? (
        <p role="alert" className="mr-auto text-[13px] text-am-red">
          {error === "close" ? text.closeFailed : text.saveFailed}
        </p>
      ) : null}
      <Button
        type="button"
        variant="outline"
        disabled={!canSave}
        onClick={onSave}
        className="h-10 rounded-full bg-white px-5 text-[14px] font-semibold text-am-label"
      >
        {text.saveDraft}
      </Button>
      <Button
        type="button"
        disabled={!canPublish}
        onClick={onPublish}
        className="h-10 rounded-full bg-am-red px-6 text-[14px] font-semibold text-white hover:bg-am-red/90"
      >
        {text.publish}
      </Button>
    </div>
  )
}

export { ReviewPanelFooter }
