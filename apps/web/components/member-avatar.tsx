import Image from "next/image"

import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"

// The picture is served as is, because each resize counts towards a monthly Vercel limit.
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
          unoptimized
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
