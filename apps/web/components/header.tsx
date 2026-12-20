"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Menu } from "lucide-react"

import { Button } from "@workspace/ui/components/button"
import { AccountMenu } from "@/components/account-menu"
import { NotificationsMenu } from "@/components/notifications-menu"
import { SearchBar } from "@/components/search-bar"
import { useText } from "@/components/text-provider"
import { useUser } from "@/components/user-provider"
import { authClient } from "@/lib/auth-client"

function Header({ onToggleSidebar }: { onToggleSidebar: () => void }) {
  const text = useText().header
  const user = useUser()
  const router = useRouter()

  async function signOut() {
    await authClient.signOut()
    router.push("/")
    router.refresh()
  }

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
        {user ? (
          <>
            <NotificationsMenu />
            <AccountMenu user={user} signOut={signOut} />
          </>
        ) : (
          <Button render={<Link href="/sign-in" />}>{text.signIn}</Button>
        )}
      </div>
    </header>
  )
}

export { Header }
