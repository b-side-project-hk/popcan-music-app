"use client"

import { useState } from "react"
import { Plus, Search } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Input } from "@workspace/ui/components/input"
import { PLAYLISTS } from "@workspace/shared/mock-data"

function AddToPlaylistMenu({
  trigger,
  align = "start",
}: {
  trigger: React.ReactElement
  align?: "start" | "end"
}) {
  const [query, setQuery] = useState("")

  const filteredPlaylists = PLAYLISTS.filter((playlist) =>
    playlist.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent align={align} className="w-72">
        <div className="relative p-1 pb-0">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-3.5 -translate-y-1/2 text-muted-foreground"
            strokeWidth={2.2}
          />
          <Input
            value={query}
            onValueChange={setQuery}
            onKeyDown={(event) => event.stopPropagation()}
            placeholder="Find a playlist"
            aria-label="Find a playlist"
            className="h-8 border-0 bg-muted pl-8 text-[13px] shadow-none focus-visible:ring-0"
          />
        </div>

        <DropdownMenuItem className="gap-2 py-1.5 font-medium">
          <Plus className="size-4" strokeWidth={2.2} />
          New playlist
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {filteredPlaylists.length > 0 ? (
          filteredPlaylists.map((playlist) => (
            <DropdownMenuItem key={playlist} className="py-1.5">
              {playlist}
            </DropdownMenuItem>
          ))
        ) : (
          <div className="px-1.5 py-2 text-sm text-muted-foreground">No playlists found</div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { AddToPlaylistMenu }
