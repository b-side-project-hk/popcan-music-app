import { and, eq, inArray, sql } from "drizzle-orm"

import type { Db } from "@workspace/shared/db/client"
import {
  playlists,
  playlistSaves,
  playlistSongs,
  songs,
} from "@workspace/shared/db/schema"
import { isVisible } from "@workspace/shared/db/visibility"
import type {
  CreatePlaylist,
  UpdatePlaylist,
} from "@workspace/shared/schemas/playlists"
import type { PlaylistSettings } from "@workspace/shared/types"

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0]

export type PlaylistRefusal = "not_found" | "not_owner"

// A playlist the user may not see counts as missing.
function visibleTo(playlistId: string, viewerId: string) {
  return and(
    eq(playlists.id, playlistId),
    isVisible(sql`${playlists.userId}`, sql`${playlists.visibility}`, viewerId)
  )
}

// Runs a change if the user owns the playlist. The row stays locked until the
// change is saved, so two changes of one playlist never mix.
async function changeOwn<T>(
  db: Db,
  playlistId: string,
  userId: string,
  change: (tx: Tx) => Promise<T>
): Promise<T | PlaylistRefusal> {
  return db.transaction(async (tx) => {
    const [playlist] = await tx
      .select({ userId: playlists.userId })
      .from(playlists)
      .where(visibleTo(playlistId, userId))
      .for("update")
    if (!playlist) return "not_found"
    if (playlist.userId !== userId) return "not_owner"
    return change(tx)
  })
}

async function markChanged(tx: Tx, playlistId: string): Promise<void> {
  await tx
    .update(playlists)
    .set({ updatedAt: new Date() })
    .where(eq(playlists.id, playlistId))
}

async function getSongRows(tx: Tx, playlistId: string) {
  return tx
    .select({
      songId: playlistSongs.songId,
      position: playlistSongs.position,
    })
    .from(playlistSongs)
    .where(eq(playlistSongs.playlistId, playlistId))
}

export async function createPlaylist(
  db: Db,
  userId: string,
  data: CreatePlaylist
): Promise<{ id: string }> {
  const [playlist] = await db
    .insert(playlists)
    .values({ ...data, userId })
    .returning({ id: playlists.id })
  return playlist!
}

export async function updatePlaylist(
  db: Db,
  playlistId: string,
  userId: string,
  data: UpdatePlaylist
): Promise<PlaylistSettings | PlaylistRefusal> {
  return changeOwn(db, playlistId, userId, async (tx) => {
    const [playlist] = await tx
      .update(playlists)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(playlists.id, playlistId))
      .returning({
        id: playlists.id,
        name: playlists.name,
        description: playlists.description,
        visibility: playlists.visibility,
      })
    return playlist!
  })
}

export async function deletePlaylist(
  db: Db,
  playlistId: string,
  userId: string
): Promise<"deleted" | PlaylistRefusal> {
  return changeOwn(db, playlistId, userId, async (tx) => {
    await tx.delete(playlists).where(eq(playlists.id, playlistId))
    return "deleted" as const
  })
}

// New songs go to the end. Songs already in the playlist are skipped.
export async function addSongs(
  db: Db,
  playlistId: string,
  userId: string,
  songIds: number[]
): Promise<"added" | "unknown_song" | PlaylistRefusal> {
  return changeOwn(db, playlistId, userId, async (tx) => {
    const found = await tx
      .select({ id: songs.id })
      .from(songs)
      .where(inArray(songs.id, songIds))
    if (found.length < songIds.length) return "unknown_song" as const

    const rows = await getSongRows(tx, playlistId)
    const present = new Set(rows.map((row) => row.songId))
    const last = Math.max(0, ...rows.map((row) => row.position))
    const added = songIds.filter((songId) => !present.has(songId))
    if (added.length > 0) {
      await tx.insert(playlistSongs).values(
        added.map((songId, index) => ({
          playlistId,
          songId,
          position: last + index + 1,
        }))
      )
      await markChanged(tx, playlistId)
    }
    return "added" as const
  })
}

// "songIds" must have every song of the playlist once.
export async function orderSongs(
  db: Db,
  playlistId: string,
  userId: string,
  songIds: number[]
): Promise<"saved" | "wrong_songs" | PlaylistRefusal> {
  return changeOwn(db, playlistId, userId, async (tx) => {
    const rows = await getSongRows(tx, playlistId)
    const sent = new Set(songIds)
    const matches =
      songIds.length === rows.length &&
      sent.size === rows.length &&
      rows.every((row) => sent.has(row.songId))
    if (!matches) return "wrong_songs" as const

    if (rows.length > 0) {
      await tx.execute(sql`
        update public.playlist_songs
        set position = array_position(
          array[${sql.join(songIds, sql`, `)}]::int[], song_id
        )
        where playlist_id = ${playlistId}
      `)
      await markChanged(tx, playlistId)
    }
    return "saved" as const
  })
}

export async function removeSongs(
  db: Db,
  playlistId: string,
  userId: string,
  songIds: number[]
): Promise<"removed" | PlaylistRefusal> {
  return changeOwn(db, playlistId, userId, async (tx) => {
    await tx
      .delete(playlistSongs)
      .where(
        and(
          eq(playlistSongs.playlistId, playlistId),
          inArray(playlistSongs.songId, songIds)
        )
      )
    // Close the gaps in the order.
    await tx.execute(sql`
      update public.playlist_songs ps
      set position = ordered.position
      from (
        select song_id, row_number() over (order by position)::int as position
        from public.playlist_songs
        where playlist_id = ${playlistId}
      ) ordered
      where ps.playlist_id = ${playlistId} and ps.song_id = ordered.song_id
    `)
    await markChanged(tx, playlistId)
    return "removed" as const
  })
}

export async function savePlaylist(
  db: Db,
  playlistId: string,
  userId: string
): Promise<"saved" | "not_found" | "own_playlist"> {
  const [playlist] = await db
    .select({ userId: playlists.userId })
    .from(playlists)
    .where(visibleTo(playlistId, userId))
  if (!playlist) return "not_found"
  if (playlist.userId === userId) return "own_playlist"

  await db
    .insert(playlistSaves)
    .values({ userId, playlistId })
    .onConflictDoNothing()
  return "saved"
}

export async function unsavePlaylist(
  db: Db,
  playlistId: string,
  userId: string
): Promise<void> {
  await db
    .delete(playlistSaves)
    .where(
      and(
        eq(playlistSaves.userId, userId),
        eq(playlistSaves.playlistId, playlistId)
      )
    )
}
