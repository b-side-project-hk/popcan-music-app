import { LISTENED_MEDIA } from "@workspace/shared/mock-data"

import { MediaGrid } from "@/components/media-grid"

export default function ListenedSongsPage() {
  if (LISTENED_MEDIA.length === 0) {
    return (
      <main className="flex min-w-0 flex-1 flex-col gap-2 px-5 py-6">
        <h1 className="text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">
          Listened Songs
        </h1>
        <p className="text-[14px] text-am-secondary-label">
          Songs you listen to will show up here.
        </p>
      </main>
    )
  }

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-6">
      <MediaGrid title="Listened Songs" media={LISTENED_MEDIA} />
    </main>
  )
}
