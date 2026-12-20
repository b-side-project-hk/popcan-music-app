"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Compass,
  Heart,
  History,
  ListMusic,
  MessageSquare,
  Settings,
  Users,
} from "lucide-react"

import { Dialog, DialogTrigger } from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"
import { useSidebarCollapsed } from "@/components/app-shell"
import { SettingsDialogContent } from "@/components/settings-dialog"
import { useText } from "@/components/text-provider"

const itemClassName =
  "flex h-9 items-center gap-3 overflow-hidden rounded-[8px] px-[15px] text-[14px] font-medium whitespace-nowrap transition-colors hover:bg-black/[0.045] active:bg-black/[0.06]"

function ProfileSidebar() {
  const pathname = usePathname()
  const collapsed = useSidebarCollapsed()
  const text = useText().profileSidebar
  const navItems = [
    { href: "/profile/playlists", label: text.playlists, icon: ListMusic },
    {
      href: "/profile/listened-songs",
      label: text.listenedSongs,
      icon: History,
    },
    { href: "/profile/liked-songs", label: text.likedSongs, icon: Heart },
    { href: "/profile/reviews", label: text.reviews, icon: MessageSquare },
    { href: "/profile/community", label: text.community, icon: Users },
  ]

  return (
    <aside
      className={cn(
        "sticky top-[62px] hidden h-[calc(100svh-62px)] shrink-0 flex-col overflow-y-auto border-r border-transparent bg-white px-3 py-4 transition-[width] duration-200 ease-linear lg:flex",
        collapsed ? "w-[4.5rem]" : "w-48"
      )}
    >
      <Link
        href="/"
        title={collapsed ? text.explore : undefined}
        className={cn(itemClassName, "shrink-0 text-am-label")}
      >
        <Compass
          className="size-[18px] shrink-0 text-[#4a4a4f]"
          strokeWidth={1.9}
        />
        {!collapsed && text.explore}
      </Link>

      <div className="my-2 h-px bg-black/[0.06]" />

      {!collapsed && (
        <h2 className="mb-0.5 flex h-6 shrink-0 items-center px-[15px] text-[13px] font-semibold whitespace-nowrap text-am-secondary-label">
          {text.mySpace}
        </h2>
      )}

      <ul className="flex flex-col gap-0.5">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href

          return (
            <li key={href}>
              <Link
                href={href}
                title={collapsed ? label : undefined}
                className={cn(
                  itemClassName,
                  isActive ? "bg-black/[0.055] text-am-red" : "text-am-label"
                )}
              >
                <Icon
                  className={cn(
                    "size-[18px] shrink-0",
                    !isActive && "text-[#4a4a4f]"
                  )}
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
                  title={collapsed ? text.settings : undefined}
                  className={cn(itemClassName, "w-full text-am-label")}
                >
                  <Settings
                    className="size-[18px] shrink-0 text-[#4a4a4f]"
                    strokeWidth={1.9}
                  />
                  {!collapsed && text.settings}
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
