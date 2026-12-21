import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { deleteReview, updateReview } from "@workspace/shared/db/reviews"
import {
  parseReviewId,
  updateReviewSchema,
} from "@workspace/shared/schemas/reviews"

type Context = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: Context) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const body = updateReviewSchema.safeParse(
    await request.json().catch(() => null)
  )
  if (!body.success) {
    return Response.json({ error: "Invalid review" }, { status: 400 })
  }
  const reviewId = parseReviewId((await params).id)
  const review =
    reviewId === null
      ? "not_found"
      : await updateReview(getDb(), reviewId, user.id, body.data)
  if (review === "not_found") {
    return Response.json({ error: "Review not found" }, { status: 404 })
  }
  if (review === "not_owner") {
    return Response.json({ error: "Not your review" }, { status: 403 })
  }
  return Response.json(review)
}

export async function DELETE(request: Request, { params }: Context) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const reviewId = parseReviewId((await params).id)
  const result =
    reviewId === null
      ? "not_found"
      : await deleteReview(getDb(), reviewId, user.id)
  if (result === "not_found") {
    return Response.json({ error: "Review not found" }, { status: 404 })
  }
  if (result === "not_owner") {
    return Response.json({ error: "Not your review" }, { status: 403 })
  }
  return new Response(null, { status: 204 })
}
