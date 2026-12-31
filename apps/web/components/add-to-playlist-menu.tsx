"use client"

import { useRef, useState, type ReactElement } from "react"

import { Dialog } from "@workspace/ui/components/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { CreatePlaylistDrawerContent } from "@/components/create-playlist-drawer-content"
import { useSignInPopup } from "@/components/feedback-provider"
import { PlaylistMenuItems } from "@/components/playlist-menu-items"
import { useUser } from "@/components/user-provider"

function AddToPlaylistMenu({
  songIds,
  trigger,
  align = "start",
}: {
  songIds: number[]
  trigger: ReactElement
  align?: "start" | "end"
}) {
  const user = useUser()
  const openSignIn = useSignInPopup()
  const [open, setOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState("")
  const [creating, setCreating] = useState(false)
  const pendingWritesRef = useRef(Promise.resolve())

  return (
    <>
      <DropdownMenu
        open={open}
        onOpenChange={(next, details) => {
          if (next && !user) {
            details.cancel()
            openSignIn()
          } else {
            setOpen(next)
          }
        }}
      >
        <DropdownMenuTrigger render={trigger} disabled={songIds.length === 0} />
        <DropdownMenuContent
          align={align}
          className="max-h-[var(--available-height)] w-72 overflow-y-auto"
        >
          {open ? (
            <PlaylistMenuItems
              songIds={songIds}
              pendingWritesRef={pendingWritesRef}
              onUnauthorized={() => {
                setOpen(false)
                openSignIn()
              }}
              onNew={(name) => {
                setOpen(false)
                setNewName(name)
                setCreateOpen(true)
              }}
            />
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog
        open={createOpen}
        onOpenChange={(next, details) => {
          if (!next && creating) details.cancel()
          else setCreateOpen(next)
        }}
      >
        {createOpen ? (
          <CreatePlaylistDrawerContent
            songIds={songIds}
            initialName={newName}
            onCreatingChange={setCreating}
            onClose={() => setCreateOpen(false)}
          />
        ) : null}
      </Dialog>
    </>
  )
}

export { AddToPlaylistMenu }
