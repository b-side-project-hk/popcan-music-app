import { Headphones } from "lucide-react"

import { BurstToggleButton } from "@/components/burst-toggle-button"

function ListenedButton({ size = "default" }: { size?: "default" | "lg" }) {
  return (
    <BurstToggleButton
      icon={<Headphones />}
      activeLabel="Mark as unlistened"
      inactiveLabel="Mark as listened"
      size={size}
      variant="ghost"
      fillOnActive={false}
      className="text-am-label/70 hover:bg-black/[0.06] hover:text-am-label"
    />
  )
}

export { ListenedButton }
