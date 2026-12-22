import { and, eq, sql, type SQL } from "drizzle-orm"

import type { Db } from "@workspace/shared/db/client"
import { albums, likes, listens, songs } from "@workspace/shared/db/schema"
import type { MarkTarget } from "@workspace/shared/schemas/marks"

// A mark is a like or a listen. Both tables have the same shape.
const TABLES = { likes, listens }

export type MarkKind = keyof typeof TABLES

// A column that says whether the user marked the song or album with this ID.
export function hasMark(
  kind: MarkKind,
  column: "song_id" | "album_id",
  userId: string | undefined,
  id: SQL
): SQL<boolean> {
  if (!userId) return sql<boolean>`false`
  return sql<boolean>`exists (
    select 1 from public.${sql.identifier(kind)} m
    where m.user_id = ${userId} and m.${sql.identifier(column)} = ${id}
  )`
}

export async function hasTarget(db: Db, target: MarkTarget): Promise<boolean> {
  const found =
    "songId" in target
      ? await db
          .select({ id: songs.id })
          .from(songs)
          .where(eq(songs.id, target.songId))
      : await db
          .select({ id: albums.id })
          .from(albums)
          .where(eq(albums.id, target.albumId))
  return found.length > 0
}

// Returns false when there is no such song or album.
export async function addMark(
  db: Db,
  kind: MarkKind,
  userId: string,
  target: MarkTarget
): Promise<boolean> {
  if (!(await hasTarget(db, target))) return false

  await db
    .insert(TABLES[kind])
    .values({ userId, ...target })
    .onConflictDoNothing()
  return true
}

export async function removeMark(
  db: Db,
  kind: MarkKind,
  userId: string,
  target: MarkTarget
): Promise<void> {
  const table = TABLES[kind]
  await db
    .delete(table)
    .where(
      and(
        eq(table.userId, userId),
        "songId" in target
          ? eq(table.songId, target.songId)
          : eq(table.albumId, target.albumId)
      )
    )
}
