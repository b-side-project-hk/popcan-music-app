import { Skeleton } from "@workspace/ui/components/skeleton"

const ROW_COUNT = 3
const CARD_COUNT = 6

export default function Loading() {
  return (
    <main className="flex min-w-0 flex-1 flex-col gap-8 px-5 py-6">
      {Array.from({ length: ROW_COUNT }, (_, row) => (
        <div key={row} className="flex flex-col gap-3">
          <Skeleton className="h-5 w-40" />
          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: CARD_COUNT }, (_, card) => (
              <div key={card} className="flex w-40 shrink-0 flex-col gap-2">
                <Skeleton className="aspect-square w-full" />
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </main>
  )
}
