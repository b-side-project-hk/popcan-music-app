"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Compass,
  Heart,
  History,
  Home,
  ListMusic,
  MessageSquare,
  Music,
  Settings,
  Users,
} from "lucide-react"

import type { Language } from "@workspace/shared/i18n"
import { Dialog, DialogTrigger } from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"
import { LegalLinks } from "@/components/legal-links"
import { SettingsDialogContent } from "@/components/settings-dialog"
import { useText } from "@/components/text-provider"

const LINK_CLASS =
  "flex h-10 items-center gap-3 rounded-[8px] px-[15px] text-[14px] font-medium transition-colors hover:bg-black/[0.045] active:bg-black/[0.06] lg:h-9 any-pointer-coarse:min-h-10"
const ICON_CLASS = "size-[18px] shrink-0"

function Sidebar({
  language,
  profile = false,
  collapsed = false,
  onNavigate,
}: {
  language: Language
  profile?: boolean
  collapsed?: boolean
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const { header, sidebar, profileSidebar } = useText()
  const items = profile
    ? [
        {
          href: "/profile/playlists",
          label: profileSidebar.playlists,
          icon: ListMusic,
        },
        {
          href: "/profile/listened-songs",
          label: profileSidebar.listenedSongs,
          icon: History,
        },
        {
          href: "/profile/liked-songs",
          label: profileSidebar.likedSongs,
          icon: Heart,
        },
        {
          href: "/profile/reviews",
          label: profileSidebar.reviews,
          icon: MessageSquare,
        },
        {
          href: "/profile/community",
          label: profileSidebar.community,
          icon: Users,
        },
      ]
    : [
        { href: "/", label: sidebar.home, icon: Home },
        { href: "/songs", label: sidebar.songs, icon: Music },
        { href: "/playlists", label: sidebar.playlists, icon: ListMusic },
        { href: "/social", label: sidebar.social, icon: Users },
      ]

  return (
    <nav aria-label={header.navigation} className="flex min-h-full flex-col">
      {profile && (
        <>
          <Link
            href="/"
            aria-label={collapsed ? profileSidebar.explore : undefined}
            title={collapsed ? profileSidebar.explore : undefined}
            onNavigate={onNavigate}
            className={cn(LINK_CLASS, "text-am-label")}
          >
            <Compass className={ICON_CLASS} strokeWidth={1.9} />
            {!collapsed && profileSidebar.explore}
          </Link>
          <div className="my-2 border-t border-border" />
          {!collapsed && (
            <h2 className="mb-0.5 px-[15px] py-1 text-[13px] font-semibold text-am-secondary-label">
              {profileSidebar.mySpace}
            </h2>
          )}
        </>
      )}

      <ul className="flex flex-col gap-0.5">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={collapsed ? label : undefined}
                title={collapsed ? label : undefined}
                onNavigate={onNavigate}
                className={cn(
                  LINK_CLASS,
                  active ? "bg-black/[0.055] text-am-cyan" : "text-am-label"
                )}
              >
                <Icon className={ICON_CLASS} strokeWidth={1.9} />
                {!collapsed && label}
              </Link>
            </li>
          )
        })}
      </ul>

      {profile && (
        <>
          <div className="my-2 border-t border-border" />
          <Dialog>
            <DialogTrigger
              aria-label={collapsed ? profileSidebar.settings : undefined}
              title={collapsed ? profileSidebar.settings : undefined}
              className={cn(LINK_CLASS, "w-full text-am-label")}
            >
              <Settings className={ICON_CLASS} strokeWidth={1.9} />
              {!collapsed && profileSidebar.settings}
            </DialogTrigger>
            <SettingsDialogContent />
          </Dialog>
        </>
      )}

      {!collapsed && <LegalLinks language={language} />}
    </nav>
  )
}

export { Sidebar }
