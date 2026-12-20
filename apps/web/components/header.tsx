"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Heart,
  History,
  ListMusic,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  User,
  Users,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import { Dialog } from "@workspace/ui/components/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { cn } from "@workspace/ui/lib/utils"
import { PLAYLIST_ADDED_EVENT } from "@/components/add-to-playlist-menu"
import { NotificationsMenu } from "@/components/notifications-menu"
import { SearchBar } from "@/components/search-bar"
import { SettingsDialogContent } from "@/components/settings-dialog"
import { useText } from "@/components/text-provider"

function Header({ onToggleSidebar }: { onToggleSidebar: () => void }) {
  const text = useText().header
  const [bumpId, setBumpId] = useState(0)
  const [settingsOpen, setSettingsOpen] = useState(false)

  useEffect(() => {
    function handlePlaylistAdded() {
      setBumpId((id) => id + 1)
    }
    window.addEventListener(PLAYLIST_ADDED_EVENT, handlePlaylistAdded)
    return () =>
      window.removeEventListener(PLAYLIST_ADDED_EVENT, handlePlaylistAdded)
  }, [])

  useEffect(() => {
    if (bumpId === 0) return
    const timeout = setTimeout(() => setBumpId(0), 600)
    return () => clearTimeout(timeout)
  }, [bumpId])

  return (
    <header className="sticky top-0 z-40 flex h-[62px] w-full shrink-0 items-center gap-4 border-b border-border bg-background px-5">
      <Button
        variant="outline"
        size="icon"
        aria-label={text.toggleSidebar}
        onClick={onToggleSidebar}
      >
        <Menu />
      </Button>

      <Link
        href="/"
        className="flex shrink-0 items-center gap-[3px] text-[22px] leading-none font-semibold tracking-[-0.02em] text-am-label"
      >
        <Image
          src="/logo.svg"
          alt=""
          width={36}
          height={36}
          className="-mr-2"
        />
        PopCan
      </Link>

      <div className="flex min-w-0 flex-1 justify-center">
        <SearchBar />
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <NotificationsMenu />

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label={text.account}
                className="relative rounded-full"
              >
                {bumpId > 0 && (
                  <span
                    key={`ring-${bumpId}`}
                    aria-hidden
                    className="pointer-events-none absolute inset-0 animate-avatar-ring rounded-full bg-am-red"
                  />
                )}
                <Avatar
                  key={`avatar-${bumpId}`}
                  className={cn("size-8", bumpId > 0 && "animate-avatar-bump")}
                >
                  <AvatarFallback className="bg-am-red text-white">
                    <User
                      className="size-4"
                      strokeWidth={0}
                      fill="currentColor"
                    />
                  </AvatarFallback>
                </Avatar>
              </Button>
            }
          />
          <DropdownMenuContent className="w-56">
            <DropdownMenuItem
              render={<Link href="/profile/playlists" />}
              className="gap-2"
            >
              <ListMusic className="size-4" strokeWidth={2.2} />
              {text.playlists}
            </DropdownMenuItem>
            <DropdownMenuItem
              render={<Link href="/profile/listened-songs" />}
              className="gap-2"
            >
              <History className="size-4" strokeWidth={2.2} />
              {text.listenedSongs}
            </DropdownMenuItem>
            <DropdownMenuItem
              render={<Link href="/profile/liked-songs" />}
              className="gap-2"
            >
              <Heart className="size-4" strokeWidth={2.2} />
              {text.likedSongs}
            </DropdownMenuItem>
            <DropdownMenuItem
              render={<Link href="/profile/reviews" />}
              className="gap-2"
            >
              <MessageSquare className="size-4" strokeWidth={2.2} />
              {text.reviews}
            </DropdownMenuItem>
            <DropdownMenuItem
              render={<Link href="/profile/community" />}
              className="gap-2"
            >
              <Users className="size-4" strokeWidth={2.2} />
              {text.community}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="gap-2"
              onClick={() => setSettingsOpen(true)}
            >
              <Settings className="size-4" strokeWidth={2.2} />
              {text.settings}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2 text-destructive">
              <LogOut className="size-4" strokeWidth={2.2} />
              {text.signOut}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
          <SettingsDialogContent />
        </Dialog>
      </div>
    </header>
  )
}

export { Header }
