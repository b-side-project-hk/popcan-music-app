import { ChevronDown } from "lucide-react"

import type { Visibility } from "@workspace/shared/types"
import { SelectMenu } from "@/components/select-menu"
import { useText } from "@/components/text-provider"

function ReviewVisibilityField({
  value,
  onChange,
}: {
  value: Visibility
  onChange: (value: Visibility) => void
}) {
  const text = useText()
  const label = text.writeReview.chooseVisibility
  const values = Object.keys(text.visibility) as Visibility[]

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[13.5px] font-medium text-am-label/70">
        {label}
      </span>
      <SelectMenu
        value={text.visibility[value]}
        options={values.map((option) => text.visibility[option])}
        onChange={(name) =>
          onChange(values.find((option) => text.visibility[option] === name)!)
        }
        contentClassName="w-[var(--anchor-width)]"
        trigger={
          <button
            type="button"
            aria-label={label}
            className="flex h-11 w-full items-center justify-between rounded-lg bg-am-fill px-3.5 text-[14px] text-am-label"
          >
            {text.visibility[value]}
            <ChevronDown
              className="size-4 shrink-0 text-am-secondary-label"
              strokeWidth={2.2}
            />
          </button>
        }
      />
    </div>
  )
}

export { ReviewVisibilityField }
