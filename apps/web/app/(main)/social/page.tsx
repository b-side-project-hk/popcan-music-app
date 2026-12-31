import Link from "next/link"

import { getDb } from "@workspace/shared/db/client"
import { getFeed } from "@workspace/shared/db/feed"
import { getText } from "@workspace/shared/i18n"
import { Button } from "@workspace/ui/components/button"
import { getRequestLanguage } from "@/lib/language"
import { getSessionUser } from "@/lib/session"

import { Feed } from "./feed"

export default async function SocialPage() {
  const user = await getSessionUser()
  const text = getText(await getRequestLanguage())

  return (
    <main className="flex max-w-2xl min-w-0 flex-1 flex-col px-5 py-6">
      <h1 className="pb-4 text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">
        {text.sidebar.social}
      </h1>

      {user ? (
        <Feed first={await getFeed(getDb(), user.id)} />
      ) : (
        <div className="flex flex-col items-start gap-3">
          <p className="text-[14px] text-am-secondary-label">
            {text.social.signedOut}
          </p>
          <Button nativeButton={false} render={<Link href="/sign-in" />}>
            {text.header.signIn}
          </Button>
        </div>
      )}
    </main>
  )
}
