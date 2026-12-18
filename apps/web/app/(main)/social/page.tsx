import { FEED_ITEMS } from "@workspace/shared/mock-data"

import { FeedRow } from "./feed-row"

export default function SocialPage() {
  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-6">
      <h1 className="pb-4 text-[20px] leading-none font-bold tracking-[-0.02em] text-am-label">Social</h1>

      <ul className="rounded-[12px] bg-am-fill px-5">
        {FEED_ITEMS.map((item) => (
          <FeedRow key={item.id} item={item} />
        ))}
      </ul>
    </main>
  )
}
