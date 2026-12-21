import { desc, sql } from "drizzle-orm"

import type { Db } from "@workspace/shared/db/client"
import { ROLE_NAMES, ROLE_ORDER } from "@workspace/shared/db/artist"
import { hasMark } from "@workspace/shared/db/marks"
import { songs } from "@workspace/shared/db/schema"
import {
  artistNames,
  escapeLike,
  likeCount,
  matchSong,
  songMarks,
} from "@workspace/shared/db/songs"
import type { SearchQuery } from "@workspace/shared/schemas/search"
import type {
  SearchArtist,
  SearchPlaylist,
  SearchResponse,
  SongListItem,
} from "@workspace/shared/types"

type Page = { limit: number; offset: number }

async function findSongs(
  db: Db,
  pattern: string,
  { limit, offset }: Page,
  userId: string | undefined
): Promise<SongListItem[]> {
  const rows = await db
    .select({
      id: songs.id,
      title: songs.songName,
      artist: artistNames,
      imageUrl: songs.imageUrl,
      releaseDate: songs.releaseDate,
      ...songMarks(userId),
    })
    .from(songs)
    .where(matchSong(pattern))
    .orderBy(desc(likeCount), desc(songs.releaseDate), desc(songs.id))
    .limit(limit + 1)
    .offset(offset)
  return rows
}

async function findAlbums(
  db: Db,
  pattern: string,
  { limit, offset }: Page,
  userId: string | undefined
): Promise<SongListItem[]> {
  const result = await db.execute<SongListItem>(
    sql`
      select al.id, al.album_name as title, al.image_url as "imageUrl",
        al.release_date::text as "releaseDate",
        ${hasMark("likes", "album_id", userId, sql`al.id`)} as "isLiked",
        ${hasMark("listens", "album_id", userId, sql`al.id`)} as "isListened",
        coalesce((
          select string_agg(a.name, ', ' order by aa.position, a.id)
          from curated.albums_artists aa
          join curated.artists a on a.id = aa.artist_id
          where aa.album_id = al.id
        ), '') as artist
      from curated.albums al
      where al.album_name ilike ${pattern}
        or exists (
          select 1 from curated.albums_artists aa
          join curated.artists a on a.id = aa.artist_id
          where aa.album_id = al.id and a.name ilike ${pattern}
        )
      order by (
          select count(*) from public.likes l
          join curated.albums_songs s on s.song_id = l.song_id
          where s.album_id = al.id
        ) desc, al.release_date desc, al.id desc
      limit ${limit + 1} offset ${offset}
    `
  )
  return result.rows
}

async function findArtists(
  db: Db,
  pattern: string,
  { limit, offset }: Page
): Promise<SearchArtist[]> {
  const result = await db.execute<{
    id: number
    name: string
    imageUrl: string | null
    roleNames: string[]
  }>(sql`
    select a.id, a.name, a.image_url as "imageUrl",
      array_agg(distinct r.role_name) as "roleNames"
    from curated.artists a
    left join curated.songs_artists_roles sar on sar.artist_id = a.id
    left join curated.roles r on r.id = sar.role_id
    where a.name ilike ${pattern}
    group by a.id
    order by count(distinct sar.song_id) desc, a.id asc
    limit ${limit + 1} offset ${offset}
  `)
  return result.rows.map(({ roleNames, ...artist }) => {
    const shown = roleNames.map((name) => ROLE_NAMES[name])
    return {
      ...artist,
      roles: ROLE_ORDER.filter((role) => shown.includes(role)),
    }
  })
}

async function findPlaylists(
  db: Db,
  pattern: string,
  { limit, offset }: Page
): Promise<SearchPlaylist[]> {
  const result = await db.execute<SearchPlaylist>(sql`
    select p.id, p.name
    from public.playlists p
    where p.visibility = 'public' and p.name ilike ${pattern}
    order by (select count(*) from public.playlist_saves ps where ps.playlist_id = p.id) desc,
      p.created_at desc, p.id
    limit ${limit + 1} offset ${offset}
  `)
  return result.rows
}

export async function searchAll(
  db: Db,
  query: SearchQuery,
  userId?: string
): Promise<SearchResponse> {
  const pattern = `%${escapeLike(query.q)}%`
  const page = { limit: query.limit, offset: (query.page - 1) * query.limit }
  const [songRows, albumRows, artistRows, playlistRows] = await Promise.all([
    query.types.includes("songs") ? findSongs(db, pattern, page, userId) : [],
    query.types.includes("albums") ? findAlbums(db, pattern, page, userId) : [],
    query.types.includes("artists") ? findArtists(db, pattern, page) : [],
    query.types.includes("playlists") ? findPlaylists(db, pattern, page) : [],
  ])

  return {
    songs: songRows.slice(0, query.limit),
    albums: albumRows.slice(0, query.limit),
    artists: artistRows.slice(0, query.limit),
    playlists: playlistRows.slice(0, query.limit),
    hasMore: [songRows, albumRows, artistRows, playlistRows].some(
      (rows) => rows.length > query.limit
    ),
  }
}
