"use client"

import { useState } from "react"

import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import type { ArtistRole } from "@workspace/shared/types"

import { useText } from "@/components/text-provider"

import { SongRow } from "../../song-row"

const DEFAULT_ROLES_ON = 3

function RoleFilter({ roles }: { roles: ArtistRole[] }) {
  const text = useText().artist
  const roleName = (role: string) => text.roles[role as keyof typeof text.roles]
  const [selectedRoles, setSelectedRoles] = useState<Set<string>>(
    () => new Set(roles.slice(0, DEFAULT_ROLES_ON).map(({ role }) => role))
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
        aria-label={text.filterByRole}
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
                  "bg-am-brand/15 text-am-cyan hover:bg-am-brand/15 hover:text-am-cyan"
              )}
            >
              {roleName(role)} · {count}
            </Button>
          )
        })}
      </div>

      {roles
        .filter(({ role }) => selectedRoles.has(role))
        .map(({ role, songs }) => (
          <SongRow
            key={role}
            id={`role-${role}`}
            title={roleName(role)}
            songs={songs}
            canShowAll
          />
        ))}
      {selectedRoles.size === 0 ? (
        <p className="text-[14px] text-am-secondary-label">{text.pickRole}</p>
      ) : null}
    </div>
  )
}

export { RoleFilter }
