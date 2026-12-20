import { and, asc, eq, ne, sql } from "drizzle-orm"

import type { Album } from "@workspace/shared/types"
import type { Db } from "@workspace/shared/db/client"
import {
  albums,
  albumsArtists,
  albumsSongs,
  artists,
  reviews,
  songs,
} from "@workspace/shared/db/schema"

export async function getAlbum(db: Db, id: number): Promise<Album | null> {
  const [album] = await db
    .select({
      id: albums.id,
      title: albums.albumName,
      imageUrl: albums.imageUrl,
      releaseDate: albums.releaseDate,
      spotifyUrl: albums.spotifyUrl,
      appleMusicUrl: albums.appleMusicUrl,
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
    isLiked: false,
    isListened: false,
    tracks: tracks.map((track) => ({ ...track, isLiked: false })),
    myReview: null,
    myDraft: null,
  }
}
