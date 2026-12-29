import { eq, sql } from "drizzle-orm"

import type { Db } from "@workspace/shared/db/client"
import { artists } from "@workspace/shared/db/schema"
import type { Artist, ArtistRole } from "@workspace/shared/types"

export const CROSSOVER_ARTISTS_COUNT = 12

export const ROLE_ORDER = [
  "Vocal",
  "Composer",
  "Lyricist",
  "Producer",
  "Arranger",
  "Featuring",
]

// Database role name to the role shown on the page.
export const ROLE_NAMES: Record<string, string> = {
  singer: "Vocal",
  composer: "Composer",
  lyricist: "Lyricist",
  rap_lyricist: "Lyricist",
  producer: "Producer",
  arranger: "Arranger",
  featuring: "Featuring",
}

type SongRow = {
  role: string
  id: number
  title: string
  artist: string
  imageUrl: string | null
  releaseDate: string
}

async function getRoles(db: Db, artistId: number): Promise<ArtistRole[]> {
  const result = await db.execute<{
    roleName: string
    id: number
    title: string
    artist: string
    imageUrl: string | null
    releaseDate: string
  }>(sql`
    select distinct r.role_name as "roleName", s.id, s.song_name as title,
      coalesce((
        select string_agg(a2.name, ', ' order by (r2.role_name = 'featuring'), sar2.work_group_index, a2.id)
        from curated.songs_artists_roles sar2
        join curated.artists a2 on a2.id = sar2.artist_id
        join curated.roles r2 on r2.id = sar2.role_id
        where sar2.song_id = s.id and r2.role_name in ('singer', 'featuring')
      ), '') as artist,
      s.image_url as "imageUrl", s.release_date::text as "releaseDate"
    from curated.songs_artists_roles sar
    join curated.roles r on r.id = sar.role_id
    join curated.songs s on s.id = sar.song_id
    where sar.artist_id = ${artistId}
  `)

  const rows: SongRow[] = []
  for (const row of result.rows) {
    const role = ROLE_NAMES[row.roleName]
    if (role) rows.push({ ...row, role })
  }
  // The same song can come from lyricist and rap_lyricist, so count it once.
  const seen = new Set<string>()
  const unique = rows.filter((row) => {
    const key = `${row.role}:${row.id}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  unique.sort(
    (a, b) => b.releaseDate.localeCompare(a.releaseDate) || b.id - a.id
  )

  return ROLE_ORDER.flatMap((role) => {
    const songs = unique
      .filter((row) => row.role === role)
      .map(({ id, title, artist, imageUrl, releaseDate }) => ({
        id,
        title,
        artist,
        imageUrl,
        releaseDate,
      }))
    return songs.length > 0 ? [{ role, count: songs.length, songs }] : []
  })
}

export async function getArtist(db: Db, id: number): Promise<Artist | null> {
  const [artist] = await db
    .select({
      id: artists.id,
      name: artists.name,
      imageUrl: artists.imageUrl,
      description: artists.description,
      spotifyUrl: artists.spotifyUrl,
      appleMusicUrl: artists.appleMusicUrl,
    })
    .from(artists)
    .where(eq(artists.id, id))
  if (!artist) return null

  const crossover = await db.execute<{
    id: number
    name: string
    imageUrl: string | null
    workCount: number
  }>(sql`
    select a.id, a.name, a.image_url as "imageUrl",
      count(distinct mine.song_id)::int as "workCount"
    from curated.songs_artists_roles mine
    join curated.songs_artists_roles other
      on other.song_id = mine.song_id and other.artist_id <> mine.artist_id
    join curated.artists a on a.id = other.artist_id
    where mine.artist_id = ${id}
    group by a.id
    order by "workCount" desc, a.id asc
    limit ${CROSSOVER_ARTISTS_COUNT}
  `)

  return {
    ...artist,
    roles: await getRoles(db, id),
    crossoverArtists: crossover.rows,
  }
}
