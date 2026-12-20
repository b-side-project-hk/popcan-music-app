import { LIKED_MEDIA } from "@workspace/shared/mock-data"

import { MediaGrid } from "@/components/media-grid"

export default function LikedSongsPage() {
  if (LIKED_MEDIA.length === 0) {
    return (
      <main className="flex min-w-0 flex-1 flex-col gap-2 px-5 py-6">
        <h1 className="text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">
          Liked Songs
        </h1>
        <p className="text-[14px] text-am-secondary-label">
          Songs you like will show up here.
        </p>
      </main>
    )
  }

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-6">
      <MediaGrid title="Liked Songs" media={LIKED_MEDIA} />
    </main>
  )
}
