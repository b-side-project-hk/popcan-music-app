import { X } from "lucide-react"

import {
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
} from "@workspace/ui/components/combobox"
import { useText } from "@/components/text-provider"

function SettingsInterestChips({ interests }: { interests: string[] }) {
  const text = useText().settings

  return (
    <ComboboxChips
      className="flex min-h-14 flex-wrap content-start items-center gap-1.5"
      aria-label={interests.length > 0 ? text.selectedInterests : undefined}
    >
      {interests.map((interest) => (
        <ComboboxChip
          key={interest}
          aria-label={interest}
          aria-description={text.removeHint}
          className="max-w-full gap-1 rounded-full bg-black/[0.055] px-3 py-1 text-[13px] font-medium text-am-cyan"
        >
          <span className="min-w-0 wrap-anywhere">{interest}</span>
          <ComboboxChipRemove
            aria-label={text.removeInterest.replace("{name}", interest)}
            className="text-am-cyan"
          >
            <X className="size-3.5" strokeWidth={2.4} />
          </ComboboxChipRemove>
        </ComboboxChip>
      ))}
    </ComboboxChips>
  )
}

export { SettingsInterestChips }
