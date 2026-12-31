import Image from "next/image"

import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"

const PICTURE_SIZES = "240px"

// The browser loads these directly, so our resizer stays closed to them.
const DIRECT_PHOTO_SITES = [
  "https://image-cdn-ak.spotifycdn.com/",
  "https://image-cdn-fa.spotifycdn.com/",
  "https://upload.wikimedia.org/",
]

function MemberAvatar({
  name,
  imageUrl,
  className,
}: {
  name: string
  imageUrl: string | null
  className: string
}) {
  return (
    <Avatar className={className}>
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt=""
          fill
          sizes={PICTURE_SIZES}
          unoptimized={DIRECT_PHOTO_SITES.some((site) =>
            imageUrl.startsWith(site)
          )}
          className="object-cover"
        />
      ) : (
        <AvatarFallback className="bg-primary font-semibold text-primary-foreground">
          {name.charAt(0).toUpperCase()}
        </AvatarFallback>
      )}
    </Avatar>
  )
}

export { MemberAvatar }
