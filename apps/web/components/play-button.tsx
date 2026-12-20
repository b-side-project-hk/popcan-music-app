"use client"

import { Play } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"

function PlayButton() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            className="h-12 w-fit gap-2 rounded-full bg-am-fill px-7 text-[16px] font-semibold text-am-red hover:bg-am-fill/70"
          >
            <Play className="size-[18px]" fill="currentColor" strokeWidth={0} />
            Play
          </Button>
        }
      />
      <DropdownMenuContent align="start" className="w-52">
        <DropdownMenuItem className="py-1.5">
          Play with Spotify
        </DropdownMenuItem>
        <DropdownMenuItem className="py-1.5">
          Play with Apple Music
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { PlayButton }
