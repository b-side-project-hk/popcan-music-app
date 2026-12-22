import { cn } from "@workspace/ui/lib/utils"
import { useText } from "@/components/text-provider"

const TABS = [
  "profile",
  "security",
  "preference",
  "privacy",
  "notification",
] as const

export type SettingsTab = (typeof TABS)[number]

function SettingsTabs({
  active,
  onSelect,
}: {
  active: SettingsTab
  onSelect: (tab: SettingsTab) => void
}) {
  const text = useText().settings

  return (
    <nav className="shrink-0 border-b border-black/[0.07] px-2 py-2 md:w-[200px] md:border-r md:border-b-0 md:px-4 md:py-5">
      <ul className="flex flex-wrap gap-0.5 md:flex-col">
        {TABS.map((tab) => (
          <li key={tab}>
            <button
              type="button"
              aria-current={active === tab}
              onClick={() => onSelect(tab)}
              className={cn(
                "flex h-10 w-full items-center rounded-[8px] px-2.5 text-left text-[14px] font-medium text-am-label transition-colors hover:bg-black/[0.045] md:h-9 any-pointer-coarse:min-h-10",
                active === tab && "bg-black/[0.055]"
              )}
            >
              {text.tabs[tab]}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export { SettingsTabs }
