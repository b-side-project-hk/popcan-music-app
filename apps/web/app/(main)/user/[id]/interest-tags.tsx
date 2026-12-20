"use client"

import { useContext } from "react"

import { InterestsContext } from "@/components/interests-provider"

function InterestTags({
  interests,
  isOwnProfile,
}: {
  interests: string[]
  isOwnProfile: boolean
}) {
  const [myInterests] = useContext(InterestsContext)
  const tags = isOwnProfile ? myInterests : interests

  if (tags.length === 0) return null

  return (
    <ul aria-label="Interests" className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <li
          key={tag}
          className="rounded-full bg-black/[0.055] px-3 py-1 text-[13px] font-medium text-am-red"
        >
          {tag}
        </li>
      ))}
    </ul>
  )
}

export { InterestTags }
