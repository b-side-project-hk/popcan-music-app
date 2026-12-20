"use client"

import { useState } from "react"
import { Bookmark } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

function SaveButton() {
  const [saved, setSaved] = useState(false)

  return (
    <Button
      type="button"
      aria-pressed={saved}
      onClick={() => setSaved((prev) => !prev)}
      className="h-12 w-32 gap-2 rounded-full bg-am-label px-6 text-[16px] font-semibold text-white hover:bg-am-label/85"
    >
      <Bookmark
        className="size-[18px]"
        fill={saved ? "currentColor" : "none"}
        strokeWidth={2.2}
      />
      {saved ? "Saved" : "Save"}
    </Button>
  )
}

export { SaveButton }
