"use client"

import { useEffect, useState } from "react"
import { Check, Plus, Search } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuCheckboxItemIndicator,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import { PLAYLISTS } from "@workspace/shared/mock-data"

const PLAYLIST_ADDED_EVENT = "playlist-item-added"

function AddToPlaylistMenu({
  trigger,
  align = "start",
}: {
  trigger: React.ReactElement
  align?: "start" | "end"
}) {
  const [query, setQuery] = useState("")
  const [addedPlaylists, setAddedPlaylists] = useState<Set<string>>(new Set())
  const [justAdded, setJustAdded] = useState<string | null>(null)

  useEffect(() => {
    if (!justAdded) return
    const timeout = setTimeout(() => setJustAdded(null), 500)
    return () => clearTimeout(timeout)
  }, [justAdded])

  function handleCheckedChange(playlistId: string, checked: boolean) {
    setAddedPlaylists((prev) => {
      const next = new Set(prev)
      if (checked) {
        next.add(playlistId)
      } else {
        next.delete(playlistId)
      }
      return next
    })

    if (!checked) return
    setJustAdded(playlistId)
    window.dispatchEvent(new Event(PLAYLIST_ADDED_EVENT))
  }

  const filteredPlaylists = PLAYLISTS.filter((playlist) =>
    playlist.title.toLowerCase().includes(query.toLowerCase())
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
          filteredPlaylists.map((playlist) => {
            const checked = addedPlaylists.has(playlist.id)
            return (
              <DropdownMenuCheckboxItem
                key={playlist.id}
                checked={checked}
                onCheckedChange={(next) =>
                  handleCheckedChange(playlist.id, next)
                }
                className="py-1.5"
              >
                <span className="flex size-4 shrink-0 items-center justify-center">
                  <DropdownMenuCheckboxItemIndicator>
                    <Check
                      className={cn(
                        "size-3.5 text-am-red",
                        justAdded === playlist.id &&
                          "animate-playlist-check-pop"
                      )}
                      strokeWidth={2.75}
                    />
                  </DropdownMenuCheckboxItemIndicator>
                </span>
                {playlist.title}
              </DropdownMenuCheckboxItem>
            )
          })
        ) : (
          <div className="px-1.5 py-2 text-sm text-muted-foreground">
            No playlists found
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { AddToPlaylistMenu, PLAYLIST_ADDED_EVENT }
