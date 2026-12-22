import { getDb } from "@workspace/shared/db/client"
import { getMarkList } from "@workspace/shared/db/mark-list"
import { markListQuerySchema } from "@workspace/shared/schemas/marks"
import { MediaGrid } from "@/components/media-grid"
import { getSessionUser } from "@/lib/session"

export default async function ListenedSongsPage() {
  // The layout redirects signed-out users.
  const user = await getSessionUser()
  if (!user) return null
  const first = await getMarkList(
    getDb(),
    "listens",
    user.id,
    markListQuerySchema.parse({})
  )

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-6">
      <MediaGrid
        kind="listens"
        firstItems={first.items}
        firstHasMore={first.hasMore}
      />
    </main>
  )
}
