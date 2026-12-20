import { Skeleton } from "@workspace/ui/components/skeleton"

const CARD_COUNT = 8

export default function Loading() {
  return (
    <main className="flex min-w-0 flex-1 flex-col gap-4 px-5 py-6">
      <Skeleton className="h-6 w-48" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: CARD_COUNT }, (_, card) => (
          <div key={card} className="flex flex-col gap-2">
            <Skeleton className="aspect-square w-full" />
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    </main>
  )
}
