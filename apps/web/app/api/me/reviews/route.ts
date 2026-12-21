import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { getUserReviews } from "@workspace/shared/db/review-list"
import { myReviewsQuerySchema } from "@workspace/shared/schemas/reviews"

export async function GET(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const query = myReviewsQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams)
  )
  if (!query.success) {
    return Response.json({ error: "Invalid filter" }, { status: 400 })
  }
  return Response.json(await getUserReviews(getDb(), user.id, query.data))
}
