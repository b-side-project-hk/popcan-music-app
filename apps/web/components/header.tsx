"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Bell, Heart, History, ListMusic, LogOut, Menu, MessageSquare, Search, Settings, User, Users, X } from "lucide-react"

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

function Header({ onToggleSidebar }: { onToggleSidebar: () => void }) {
  const [query, setQuery] = useState("")
  const [bumpId, setBumpId] = useState(0)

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
        <div className="relative w-full max-w-[520px]">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-am-secondary-label"
            strokeWidth={2.2}
          />
          <Input
            value={query}
            onValueChange={setQuery}
            placeholder="Search"
            aria-label="Search"
            className="h-[38px] rounded-full border-black/[0.07] bg-am-fill pr-9 pl-9.5 text-[14px] text-am-label shadow-none placeholder:text-am-secondary-label focus-visible:border-black/10 focus-visible:ring-black/5"
          />
          {query ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-1.5 size-7 -translate-y-1/2 rounded-full text-am-secondary-label hover:bg-black/5"
            >
              <X className="size-3.5" strokeWidth={2.4} />
            </Button>
          ) : null}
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
