import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { getReviews } from "@workspace/shared/db/review-list"
import { createReview } from "@workspace/shared/db/reviews"
import { markQuerySchema } from "@workspace/shared/schemas/marks"
import {
  createReviewSchema,
  reviewPageSchema,
} from "@workspace/shared/schemas/reviews"

export async function GET(request: Request) {
  const { sort, page, ...ids } = Object.fromEntries(
    new URL(request.url).searchParams
  )
  const target = markQuerySchema.safeParse(ids)
  if (!target.success) {
    return Response.json(
      { error: "Send one of songId or albumId" },
      { status: 400 }
    )
  }
  const query = reviewPageSchema.safeParse({ sort, page })
  if (!query.success) {
    return Response.json({ error: "Invalid filter" }, { status: 400 })
  }
  const user = await getCurrentUser(request.headers)
  return Response.json(
    await getReviews(getDb(), target.data, query.data, user?.id)
  )
}

export async function POST(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const body = createReviewSchema.safeParse(
    await request.json().catch(() => null)
  )
  if (!body.success) {
    return Response.json({ error: "Invalid review" }, { status: 400 })
  }
  const review = await createReview(getDb(), user.id, body.data)
  if (review === "not_found") {
    return Response.json({ error: "Not found" }, { status: 404 })
  }
  if (review === "already_reviewed") {
    return Response.json({ error: "Already reviewed" }, { status: 409 })
  }
  return Response.json(review, { status: 201 })
}
