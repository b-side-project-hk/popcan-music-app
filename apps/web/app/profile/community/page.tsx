import { getDb } from "@workspace/shared/db/client"
import { getCommunity } from "@workspace/shared/db/community"
import { communityQuerySchema } from "@workspace/shared/schemas/community"
import { getSessionUser } from "@/lib/session"

import { CommunityTabs } from "./community-tabs"

export default async function ProfileCommunityPage() {
  // The layout redirects signed-out users.
  const user = await getSessionUser()
  if (!user) return null
  const following = await getCommunity(
    getDb(),
    user.id,
    communityQuerySchema.parse({})
  )

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-6">
      <CommunityTabs following={following} />
    </main>
  )
}
