import { sql } from "drizzle-orm"

import type { Db } from "@workspace/shared/db/client"
import type { ArtistsResponse } from "@workspace/shared/types"

export const POPULAR_ARTISTS_COUNT = 12

// Only singers count. Writers and producers do not.
// Ties: more songs first, then the lowest ID.
export async function getPopularArtists(db: Db): Promise<ArtistsResponse> {
  const result = await db.execute<{
    id: number
    name: string
    imageUrl: string | null
  }>(sql`
    select a.id, a.name, a.image_url as "imageUrl"
    from curated.artists a
    join curated.songs_artists_roles sar on sar.artist_id = a.id
    join curated.roles r on r.id = sar.role_id and r.role_name = 'singer'
    left join public.likes l on l.song_id = sar.song_id
    group by a.id
    order by count(l.id) desc, count(distinct sar.song_id) desc, a.id asc
    limit ${POPULAR_ARTISTS_COUNT}
  `)
  return { artists: result.rows }
}
