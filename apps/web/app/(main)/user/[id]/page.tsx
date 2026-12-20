import { notFound } from "next/navigation"

import {
  CURRENT_USER,
  FOLLOWING,
  getUserById,
} from "@workspace/shared/mock-data"
import { ProfileHero } from "@/components/profile-hero"
import { ShareButton } from "@/components/share-button"

import { SongRow } from "../../song-row"

import { FollowButton } from "./follow-button"
import { InterestTags } from "./interest-tags"

export default async function UserPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user = getUserById(id)

  if (!user) {
    notFound()
  }

  const isOwnProfile = user.id === CURRENT_USER.id

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-8">
      <ProfileHero
        name={user.name}
        initials={user.initials}
        gradient={user.gradient}
        description={user.bio}
        tags={
          <InterestTags
            interests={user.interests}
            isOwnProfile={isOwnProfile}
          />
        }
      >
        {isOwnProfile ? null : (
          <FollowButton
            initialFollowing={FOLLOWING.some((member) => member.id === user.id)}
          />
        )}
        <ShareButton />
      </ProfileHero>

      <div className="flex flex-col gap-8 pt-10">
        <SongRow id="listened" title="Listened" songs={user.listened} />
        <SongRow id="liked" title="Liked" songs={user.liked} />
        <SongRow id="reviewed" title="Reviewed" songs={user.reviewed} />
      </div>
    </main>
  )
}
