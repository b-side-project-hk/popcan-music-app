import Image from "next/image"

import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"

const PICTURE_SIZES = "240px"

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
          className="object-cover"
        />
      ) : (
        <AvatarFallback className="bg-am-red font-semibold text-white">
          {name.charAt(0).toUpperCase()}
        </AvatarFallback>
      )}
    </Avatar>
  )
}

export { MemberAvatar }
