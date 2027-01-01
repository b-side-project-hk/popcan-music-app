import Image from "next/image"
import { Music } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

// The picture is served as is, because each resize counts towards a monthly Vercel limit.
function Artwork({
  imageUrl,
  className,
}: {
  imageUrl: string | null
  className?: string
}) {
  return (
    <div
      className={cn(
        "relative flex aspect-square shrink-0 items-center justify-center overflow-hidden bg-muted text-muted-foreground",
        className
      )}
      aria-hidden="true"
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt=""
          fill
          unoptimized
          className="object-cover"
        />
      ) : (
        <Music className="size-2/5" strokeWidth={1.5} />
      )}
    </div>
  )
}

export { Artwork }
