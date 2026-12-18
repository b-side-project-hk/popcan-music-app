import { LIKED_REVIEWS, WRITTEN_REVIEWS } from "@workspace/shared/mock-data"

import { ReviewTabs } from "./review-tabs"

export default function ProfileReviewsPage() {
  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-6">
      <ReviewTabs written={WRITTEN_REVIEWS} liked={LIKED_REVIEWS} />
    </main>
  )
}
