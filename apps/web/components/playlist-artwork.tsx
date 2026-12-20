import { Artwork } from "@/components/artwork"
import { cn } from "@workspace/ui/lib/utils"

function PlaylistArtwork({
  imageUrl,
  className,
}: {
  imageUrl: string | null
  className?: string
}) {
  return (
    <div className={cn("relative size-11 shrink-0", className)}>
      <div
        className="absolute inset-x-2.5 -top-[10px] h-[3px] rounded-t-full bg-black/[0.1]"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-1.5 -top-[5px] h-[3px] rounded-t-full bg-black/[0.22]"
        aria-hidden="true"
      />
      <Artwork imageUrl={imageUrl} className="absolute inset-0 rounded-[8px]" />
    </div>
  )
}

export { PlaylistArtwork }
