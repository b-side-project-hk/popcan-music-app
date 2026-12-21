import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { likeReview, unlikeReview } from "@workspace/shared/db/reviews"
import { parseReviewId } from "@workspace/shared/schemas/reviews"

type Context = { params: Promise<{ id: string }> }

export async function POST(request: Request, { params }: Context) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const reviewId = parseReviewId((await params).id)
  if (reviewId === null || !(await likeReview(getDb(), reviewId, user.id))) {
    return Response.json({ error: "Review not found" }, { status: 404 })
  }
  return new Response(null, { status: 204 })
}

export async function DELETE(request: Request, { params }: Context) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const reviewId = parseReviewId((await params).id)
  if (reviewId !== null) await unlikeReview(getDb(), reviewId, user.id)
  return new Response(null, { status: 204 })
}
