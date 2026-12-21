import { and, asc, eq, ne, sql } from "drizzle-orm"

import type { Album } from "@workspace/shared/types"
import type { Db } from "@workspace/shared/db/client"
import { hasMark } from "@workspace/shared/db/marks"
import { getMyDraft } from "@workspace/shared/db/drafts"
import { getMyReview } from "@workspace/shared/db/reviews"
import {
  albums,
  albumsArtists,
  albumsSongs,
  artists,
  reviews,
  songs,
} from "@workspace/shared/db/schema"

// For raw queries that call curated.albums "al".
export const albumArtistNames = sql<string>`coalesce((
  select string_agg(a.name, ', ' order by aa.position, a.id)
  from curated.albums_artists aa
  join curated.artists a on a.id = aa.artist_id
  where aa.album_id = al.id
), '')`

export async function getAlbum(
  db: Db,
  id: number,
  userId?: string
): Promise<Album | null> {
  const [album] = await db
    .select({
      id: albums.id,
      title: albums.albumName,
      imageUrl: albums.imageUrl,
      releaseDate: albums.releaseDate,
      spotifyUrl: albums.spotifyUrl,
      appleMusicUrl: albums.appleMusicUrl,
      isLiked: hasMark("likes", "album_id", userId, sql`curated.albums.id`),
      isListened: hasMark(
        "listens",
        "album_id",
        userId,
        sql`curated.albums.id`
      ),
    })
    .from(albums)
    .where(eq(albums.id, id))
  if (!album) return null

  const albumArtists = await db
    .select({ id: artists.id, name: artists.name })
    .from(albumsArtists)
    .innerJoin(artists, eq(artists.id, albumsArtists.artistId))
    .where(eq(albumsArtists.albumId, id))
    .orderBy(asc(albumsArtists.position))

  const tracks = await db
    .select({
      id: songs.id,
      number: albumsSongs.trackNumber,
      title: songs.songName,
      isLiked: hasMark("likes", "song_id", userId, sql`curated.songs.id`),
    })
    .from(albumsSongs)
    .innerJoin(songs, eq(songs.id, albumsSongs.songId))
    .where(eq(albumsSongs.albumId, id))
    .orderBy(asc(albumsSongs.trackNumber), asc(songs.id))

  const [stats] = await db
    .select({
      average: sql<string | null>`avg(${reviews.rating})`,
      count: sql<number>`count(*)::int`,
    })
    .from(reviews)
    .where(and(eq(reviews.albumId, id), ne(reviews.visibility, "only_me")))

  return {
    ...album,
    artists: albumArtists,
    rating:
      stats && stats.count > 0
        ? Number(Number(stats.average).toFixed(1))
        : null,
    ratingCount: stats?.count ?? 0,
    tracks,
    myReview: await getMyReview(db, userId, { albumId: id }),
    myDraft: await getMyDraft(db, userId, { albumId: id }),
  }
}
