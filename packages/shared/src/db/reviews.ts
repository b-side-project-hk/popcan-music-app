import { and, eq, sql } from "drizzle-orm"

import type { Db, Tx } from "@workspace/shared/db/client"
import { hasTarget } from "@workspace/shared/db/marks"
import {
  addNotification,
  removeNotification,
} from "@workspace/shared/db/notifications"
import { reviewDrafts, reviewLikes, reviews } from "@workspace/shared/db/schema"
import { isVisible } from "@workspace/shared/db/visibility"
import type { MarkTarget } from "@workspace/shared/schemas/marks"
import type {
  CreateReview,
  UpdateReview,
} from "@workspace/shared/schemas/reviews"
import type { MyReview } from "@workspace/shared/types"

const MY_REVIEW_COLUMNS = {
  id: reviews.id,
  rating: sql<number>`${reviews.rating}`.mapWith(Number),
  text: reviews.text,
  visibility: reviews.visibility,
}

// The user's own review of a song or album.
export async function getMyReview(
  db: Db,
  userId: string | undefined,
  target: MarkTarget
): Promise<MyReview | null> {
  if (!userId) return null
  const [review] = await db
    .select(MY_REVIEW_COLUMNS)
    .from(reviews)
    .where(
      and(
        eq(reviews.userId, userId),
        "songId" in target
          ? eq(reviews.songId, target.songId)
          : eq(reviews.albumId, target.albumId)
      )
    )
  return review ?? null
}

// Publishing also deletes the user's draft of the same song or album.
export async function createReview(
  db: Db,
  userId: string,
  data: CreateReview
): Promise<{ id: string } | "not_found" | "already_reviewed"> {
  if (!(await hasTarget(db, data))) return "not_found"

  return db.transaction(async (tx) => {
    const [review] = await tx
      .insert(reviews)
      .values({ ...data, userId, rating: String(data.rating) })
      .onConflictDoNothing()
      .returning({ id: reviews.id })
    if (!review) return "already_reviewed"

    await tx
      .delete(reviewDrafts)
      .where(
        and(
          eq(reviewDrafts.userId, userId),
          "songId" in data
            ? eq(reviewDrafts.songId, data.songId)
            : eq(reviewDrafts.albumId, data.albumId)
        )
      )
    return review
  })
}

// A review the user may not see counts as missing.
async function findWriterId(
  db: Db | Tx,
  reviewId: string,
  viewerId: string
): Promise<string | null> {
  const [review] = await db
    .select({ userId: reviews.userId })
    .from(reviews)
    .where(
      and(
        eq(reviews.id, reviewId),
        isVisible(sql`${reviews.userId}`, sql`${reviews.visibility}`, viewerId)
      )
    )
  return review?.userId ?? null
}

export async function updateReview(
  db: Db,
  reviewId: string,
  userId: string,
  data: UpdateReview
): Promise<MyReview | "not_found" | "not_owner"> {
  const writerId = await findWriterId(db, reviewId, userId)
  if (!writerId) return "not_found"
  if (writerId !== userId) return "not_owner"

  const [review] = await db
    .update(reviews)
    .set({
      ...data,
      rating: data.rating === undefined ? undefined : String(data.rating),
      updatedAt: new Date(),
    })
    .where(eq(reviews.id, reviewId))
    .returning(MY_REVIEW_COLUMNS)
  return review ?? "not_found"
}

export async function deleteReview(
  db: Db,
  reviewId: string,
  userId: string
): Promise<"deleted" | "not_found" | "not_owner"> {
  const writerId = await findWriterId(db, reviewId, userId)
  if (!writerId) return "not_found"
  if (writerId !== userId) return "not_owner"

  await db.delete(reviews).where(eq(reviews.id, reviewId))
  return "deleted"
}

// Returns false when the user cannot see such a review.
export async function likeReview(
  db: Db,
  reviewId: string,
  userId: string
): Promise<boolean> {
  return db.transaction(async (tx) => {
    const writerId = await findWriterId(tx, reviewId, userId)
    if (!writerId) return false

    const [like] = await tx
      .insert(reviewLikes)
      .values({ userId, reviewId })
      .onConflictDoNothing()
      .returning({ reviewId: reviewLikes.reviewId })
    if (like) {
      await addNotification(tx, {
        type: "review_like",
        actorId: userId,
        userId: writerId,
        reviewId,
      })
    }
    return true
  })
}

export async function unlikeReview(
  db: Db,
  reviewId: string,
  userId: string
): Promise<void> {
  await db.transaction(async (tx) => {
    const [like] = await tx
      .delete(reviewLikes)
      .where(
        and(eq(reviewLikes.userId, userId), eq(reviewLikes.reviewId, reviewId))
      )
      .returning({ reviewId: reviewLikes.reviewId })
    if (!like) return

    const [review] = await tx
      .select({ userId: reviews.userId })
      .from(reviews)
      .where(eq(reviews.id, like.reviewId))
    if (review) {
      await removeNotification(tx, {
        type: "review_like",
        actorId: userId,
        userId: review.userId,
        reviewId,
      })
    }
  })
}
