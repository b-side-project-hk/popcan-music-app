import { ALL_SONGS } from "@workspace/shared/mock-data"

import { SongsGrid } from "./songs-grid"

export default function SongsPage() {
  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-6">
      <SongsGrid songs={ALL_SONGS} />
    </main>
  )
}
