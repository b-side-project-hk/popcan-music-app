import { getDb } from "@workspace/shared/db/client"
import { getDrafts, getUserReviews } from "@workspace/shared/db/review-list"
import { myReviewsQuerySchema } from "@workspace/shared/schemas/reviews"
import { getSessionUser } from "@/lib/session"

import { ReviewTabs } from "./review-tabs"

export default async function ProfileReviewsPage() {
  // The layout redirects signed-out users.
  const user = await getSessionUser()
  if (!user) return null
  const db = getDb()
  const [written, liked, drafts] = await Promise.all([
    getUserReviews(db, user.id, myReviewsQuerySchema.parse({})),
    getUserReviews(db, user.id, myReviewsQuerySchema.parse({ type: "liked" })),
    getDrafts(db, user.id),
  ])

  return (
    <main className="flex max-w-2xl min-w-0 flex-1 flex-col px-5 py-6">
      <ReviewTabs written={written} liked={liked} drafts={drafts} />
    </main>
  )
}
