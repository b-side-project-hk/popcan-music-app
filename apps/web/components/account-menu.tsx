"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  Heart,
  History,
  ListMusic,
  LogOut,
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
import { SettingsDialogContent } from "@/components/settings-dialog"
import { useText } from "@/components/text-provider"
import type { SessionUser } from "@/components/user-provider"
import { PLAYLIST_ADDED_EVENT } from "@/lib/playlist-songs"

function AccountMenu({
  user,
  signOut,
}: {
  user: SessionUser
  signOut: () => void
}) {
  const text = useText().header
  const [bumpId, setBumpId] = useState(0)
  // Google sends the user back with this, to reopen the tab they left.
  const returned = useSearchParams().get("settings") === "security"
  const [settingsOpen, setSettingsOpen] = useState(returned)

  function changeSettingsOpen(open: boolean) {
    setSettingsOpen(open)
    if (open || !returned) return
    const url = new URL(window.location.href)
    url.searchParams.delete("settings")
    url.searchParams.delete("error")
    window.history.replaceState(null, "", url)
  }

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
    <>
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
                  className="pointer-events-none absolute inset-0 animate-avatar-ring rounded-full bg-primary"
                />
              )}
              <Avatar
                key={`avatar-${bumpId}`}
                className={cn("size-8", bumpId > 0 && "animate-avatar-bump")}
              >
                {user.imageUrl ? (
                  <Image
                    src={user.imageUrl}
                    alt=""
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                ) : (
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    <User
                      className="size-4"
                      strokeWidth={0}
                      fill="currentColor"
                    />
                  </AvatarFallback>
                )}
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
          <DropdownMenuItem
            className="gap-2 text-destructive"
            onClick={signOut}
          >
            <LogOut className="size-4" strokeWidth={2.2} />
            {text.signOut}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={settingsOpen} onOpenChange={changeSettingsOpen}>
        <SettingsDialogContent initialTab={returned ? "security" : "profile"} />
      </Dialog>
    </>
  )
}

export { AccountMenu }
