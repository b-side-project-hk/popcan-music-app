import { BLOCKED, FOLLOWERS, FOLLOWING } from "@workspace/shared/mock-data"

import { CommunityTabs } from "./community-tabs"

export default function ProfileCommunityPage() {
  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-6">
      <CommunityTabs
        following={FOLLOWING}
        followers={FOLLOWERS}
        blocked={BLOCKED}
      />
    </main>
  )
}
