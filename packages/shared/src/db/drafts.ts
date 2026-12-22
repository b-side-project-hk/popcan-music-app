import { and, eq, sql } from "drizzle-orm"

import type { Db } from "@workspace/shared/db/client"
import { hasTarget } from "@workspace/shared/db/marks"
import { reviewDrafts } from "@workspace/shared/db/schema"
import type { MarkTarget } from "@workspace/shared/schemas/marks"
import type { SaveDraft } from "@workspace/shared/schemas/reviews"
import type { MyDraft } from "@workspace/shared/types"

// The user's own draft of a song or album.
export async function getMyDraft(
  db: Db,
  userId: string | undefined,
  target: MarkTarget
): Promise<MyDraft | null> {
  if (!userId) return null
  const [draft] = await db
    .select({
      id: reviewDrafts.id,
      rating: sql<number | null>`${reviewDrafts.rating}`.mapWith(Number),
      text: reviewDrafts.text,
      visibility: reviewDrafts.visibility,
    })
    .from(reviewDrafts)
    .where(
      and(
        eq(reviewDrafts.userId, userId),
        "songId" in target
          ? eq(reviewDrafts.songId, target.songId)
          : eq(reviewDrafts.albumId, target.albumId)
      )
    )
  return draft ?? null
}

// Replaces the user's draft of the same song or album.
export async function saveDraft(
  db: Db,
  userId: string,
  data: SaveDraft
): Promise<{ id: string; updatedAt: Date } | "not_found"> {
  if (!(await hasTarget(db, data))) return "not_found"

  const content = {
    rating: data.rating === null ? null : String(data.rating),
    text: data.text,
    visibility: data.visibility,
    updatedAt: new Date(),
  }
  const [draft] = await db
    .insert(reviewDrafts)
    .values({
      ...content,
      userId,
      ...("songId" in data
        ? { songId: data.songId }
        : { albumId: data.albumId }),
    })
    .onConflictDoUpdate({
      target: [
        reviewDrafts.userId,
        "songId" in data ? reviewDrafts.songId : reviewDrafts.albumId,
      ],
      set: content,
    })
    .returning({ id: reviewDrafts.id, updatedAt: reviewDrafts.updatedAt })
  return draft!
}

// Returns false when the user has no such draft.
export async function deleteDraft(
  db: Db,
  draftId: string,
  userId: string
): Promise<boolean> {
  const deleted = await db
    .delete(reviewDrafts)
    .where(and(eq(reviewDrafts.id, draftId), eq(reviewDrafts.userId, userId)))
    .returning({ id: reviewDrafts.id })
  return deleted.length > 0
}
