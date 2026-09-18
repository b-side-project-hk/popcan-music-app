"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Bell, Check, ChevronDown, Heart, History, ListMusic, LogOut, Menu, MessageSquare, Search, Settings, User, Users, X } from "lucide-react"

import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import { PLAYLIST_ADDED_EVENT } from "@/components/add-to-playlist-menu"

const SEARCH_FILTERS = ["All", "Songs", "Albums", "Artists", "Playlists"] as const

function Header({ onToggleSidebar }: { onToggleSidebar: () => void }) {
  const [query, setQuery] = useState("")
  const [bumpId, setBumpId] = useState(0)
  const [searchFilter, setSearchFilter] = useState<(typeof SEARCH_FILTERS)[number]>("All")

  useEffect(() => {
    function handlePlaylistAdded() {
      setBumpId((id) => id + 1)
    }
    window.addEventListener(PLAYLIST_ADDED_EVENT, handlePlaylistAdded)
    return () => window.removeEventListener(PLAYLIST_ADDED_EVENT, handlePlaylistAdded)
  }, [])

  useEffect(() => {
    if (bumpId === 0) return
    const timeout = setTimeout(() => setBumpId(0), 600)
    return () => clearTimeout(timeout)
  }, [bumpId])

  return (
    <header className="flex h-[62px] w-full shrink-0 items-center gap-4 border-b border-border bg-background px-5">
      <Button variant="outline" size="icon" aria-label="Toggle sidebar" onClick={onToggleSidebar}>
        <Menu />
      </Button>

      <span className="shrink-0 text-[22px] leading-none font-semibold tracking-[-0.02em] text-am-label">
        Music
      </span>

      <div className="flex min-w-0 flex-1 justify-center">
        <div className="flex h-[38px] w-full max-w-[520px] items-center gap-1 rounded-full border border-black/[0.07] bg-am-fill pr-1.5 pl-1.5">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  aria-label="Filter search results"
                  className="h-[28px] shrink-0 gap-1 rounded-full bg-white px-3 text-[13px] font-medium text-am-label shadow-sm hover:bg-white aria-expanded:bg-white"
                >
                  {searchFilter}
                  <ChevronDown className="size-3.5" strokeWidth={2.4} />
                </Button>
              }
            />
            <DropdownMenuContent align="start" className="w-36">
              {SEARCH_FILTERS.map((filter) => (
                <DropdownMenuItem
                  key={filter}
                  onClick={() => setSearchFilter(filter)}
                  className={cn(
                    "justify-between",
                    searchFilter === filter && "bg-am-red/10 text-am-red data-highlighted:bg-am-red/10 data-highlighted:text-am-red"
                  )}
                >
                  {filter}
                  {searchFilter === filter && <Check className="size-3.5" strokeWidth={2.4} />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-am-secondary-label"
              strokeWidth={2.2}
            />
            <Input
              value={query}
              onValueChange={setQuery}
              placeholder="Search"
              aria-label="Search"
              className="h-[30px] rounded-full border-none bg-transparent pr-8 pl-8 text-[14px] text-am-label shadow-none placeholder:text-am-secondary-label focus-visible:ring-0"
            />
            {query ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-0.5 size-6 -translate-y-1/2 rounded-full text-am-secondary-label hover:bg-black/5"
              >
                <X className="size-3.5" strokeWidth={2.4} />
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Button variant="outline" size="icon" aria-label="Notifications">
          <Bell />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon" aria-label="Account" className="relative rounded-full">
                {bumpId > 0 && (
                  <span
                    key={`ring-${bumpId}`}
                    aria-hidden
                    className="animate-avatar-ring pointer-events-none absolute inset-0 rounded-full bg-am-red"
                  />
                )}
                <Avatar
                  key={`avatar-${bumpId}`}
                  className={cn("size-8", bumpId > 0 && "animate-avatar-bump")}
                >
                  <AvatarFallback className="bg-am-red text-white">
                    <User className="size-4" strokeWidth={0} fill="currentColor" />
                  </AvatarFallback>
                </Avatar>
              </Button>
            }
          />
          <DropdownMenuContent className="w-56">
            <DropdownMenuItem render={<Link href="/profile/playlists" />} className="gap-2">
              <ListMusic className="size-4" strokeWidth={2.2} />
              Playlists
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/profile/listened-songs" />} className="gap-2">
              <History className="size-4" strokeWidth={2.2} />
              Listened Songs
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/profile/liked-songs" />} className="gap-2">
              <Heart className="size-4" strokeWidth={2.2} />
              Liked Songs
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/profile/comments" />} className="gap-2">
              <MessageSquare className="size-4" strokeWidth={2.2} />
              Comments
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/profile/community" />} className="gap-2">
              <Users className="size-4" strokeWidth={2.2} />
              Community
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2">
              <Settings className="size-4" strokeWidth={2.2} />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2 text-destructive">
              <LogOut className="size-4" strokeWidth={2.2} />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

export { Header }
