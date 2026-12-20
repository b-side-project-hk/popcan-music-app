"use client"

import { useState } from "react"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import type { ArtistRole } from "@workspace/shared/types"

import { SongRow } from "../../song-row"

function RoleFilter({ roles }: { roles: ArtistRole[] }) {
  const [selectedRoles, setSelectedRoles] = useState<Set<string>>(
    () => new Set(roles.slice(0, 3).map(({ role }) => role))
  )

  function toggleRole(role: string) {
    setSelectedRoles((prev) => {
      const next = new Set(prev)
      if (next.has(role)) {
        next.delete(role)
      } else {
        next.add(role)
      }
      return next
    })
  }

  return (
    <div className="flex flex-col gap-8">
      <div
        role="group"
        aria-label="Filter by role"
        className="flex flex-wrap gap-2.5"
      >
        {roles.map(({ role, count }) => {
          const isSelected = selectedRoles.has(role)

          return (
            <Button
              key={role}
              type="button"
              variant="ghost"
              aria-pressed={isSelected}
              onClick={() => toggleRole(role)}
              className={cn(
                "h-10 rounded-full bg-am-fill px-5 text-[15px] font-medium text-am-label hover:bg-am-fill/70",
                isSelected &&
                  "bg-am-red/10 text-am-red hover:bg-am-red/10 hover:text-am-red"
              )}
            >
              {role} · {count}
            </Button>
          )
        })}
      </div>

      {roles
        .filter(({ role }) => selectedRoles.has(role))
        .map(({ role, songs }) => (
          <SongRow key={role} id={`role-${role}`} title={role} songs={songs} />
        ))}
    </div>
  )
}

export { RoleFilter }
