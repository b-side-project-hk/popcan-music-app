"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Menu } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { DialogTrigger } from "@workspace/ui/components/dialog"
import { AccountMenu } from "@/components/account-menu"
import { NotificationsMenu } from "@/components/notifications-menu"
import { SearchBar } from "@/components/search-bar"
import { useText } from "@/components/text-provider"
import { useUser } from "@/components/user-provider"
import { authClient } from "@/lib/auth-client"

function Header({
  sidebarCollapsed,
  onToggleSidebar,
}: {
  sidebarCollapsed: boolean
  onToggleSidebar: () => void
}) {
  const { header: text, appName } = useText()
  const user = useUser()
  const router = useRouter()

  async function signOut() {
    await authClient.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-40 grid w-full shrink-0 grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2 border-b border-border bg-background px-3 py-2 sm:flex sm:min-h-[62px] sm:gap-4 sm:px-5 lg:h-[62px] lg:py-0">
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            aria-label={text.navigation}
            className="size-10 lg:hidden"
          />
        }
      >
        <Menu />
      </DialogTrigger>
      <Button
        variant="outline"
        size="icon"
        aria-label={text.toggleSidebar}
        aria-expanded={!sidebarCollapsed}
        onClick={onToggleSidebar}
        className="hidden lg:inline-flex"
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
        {appName}
      </Link>

      <div className="order-last col-span-full flex min-w-0 flex-1 justify-center sm:order-none">
        <SearchBar />
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {user ? (
          <>
            <NotificationsMenu />
            <AccountMenu user={user} signOut={signOut} />
          </>
        ) : (
          <Button nativeButton={false} render={<Link href="/sign-in" />}>
            {text.signIn}
          </Button>
        )}
      </div>
    </header>
  )
}

export { Header }
