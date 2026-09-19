"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Heart, History, ListMusic, MessageSquare, Settings, Users } from "lucide-react"

import { Dialog, DialogTrigger } from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"
import { useSidebarCollapsed } from "@/components/app-shell"
import { SettingsDialogContent } from "@/components/settings-dialog"

const navItems = [
  { href: "/profile/playlists", label: "Playlists", icon: ListMusic },
  { href: "/profile/listened-songs", label: "Listened Songs", icon: History },
  { href: "/profile/liked-songs", label: "Liked Songs", icon: Heart },
  { href: "/profile/reviews", label: "Reviews", icon: MessageSquare },
  { href: "/profile/community", label: "Community", icon: Users },
]

function ProfileSidebar() {
  const pathname = usePathname()
  const collapsed = useSidebarCollapsed()

  return (
    <aside
      className={cn(
        "sticky top-[62px] hidden h-[calc(100svh-62px)] shrink-0 flex-col overflow-y-auto border-r border-transparent bg-white px-3 py-4 transition-[width] duration-200 ease-linear lg:flex",
        collapsed ? "w-[4.5rem]" : "w-[16.5rem]",
      )}
    >
      <ul className="flex flex-col gap-0.5">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href

          return (
            <li key={href}>
              <Link
                href={href}
                title={collapsed ? label : undefined}
                className={cn(
                  "flex h-9 items-center gap-3 rounded-[8px] px-2.5 text-[14px] font-medium transition-colors hover:bg-black/[0.045] active:bg-black/[0.06]",
                  collapsed && "justify-center px-0",
                  isActive ? "bg-black/[0.055] text-am-red" : "text-am-label",
                )}
              >
                <Icon
                  className={cn("size-[18px] shrink-0", !isActive && "text-[#4a4a4f]")}
                  strokeWidth={1.9}
                />
                {!collapsed && label}
              </Link>
            </li>
          )
        })}
      </ul>

      <div className="my-2 h-px bg-black/[0.06]" />

      <ul className="flex flex-col gap-0.5">
        <li>
          <Dialog>
            <DialogTrigger
              render={
                <button
                  type="button"
                  title={collapsed ? "Settings" : undefined}
                  className={cn(
                    "flex h-9 w-full items-center gap-3 rounded-[8px] px-2.5 text-[14px] font-medium text-am-label transition-colors hover:bg-black/[0.045] active:bg-black/[0.06]",
                    collapsed && "justify-center px-0",
                  )}
                >
                  <Settings className="size-[18px] shrink-0 text-[#4a4a4f]" strokeWidth={1.9} />
                  {!collapsed && "Settings"}
                </button>
              }
            />
            <SettingsDialogContent />
          </Dialog>
        </li>
      </ul>
    </aside>
  )
}

export { ProfileSidebar }
