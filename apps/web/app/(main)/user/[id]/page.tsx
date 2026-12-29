import { notFound } from "next/navigation"
import { Lock } from "lucide-react"

import { getDb } from "@workspace/shared/db/client"
import { getProfile } from "@workspace/shared/db/profile"
import { getText } from "@workspace/shared/i18n"
import { parseUuid } from "@workspace/shared/schemas/reviews"
import { ProfileHero } from "@/components/profile-hero"
import { getRequestLanguage } from "@/lib/language"
import { getSessionUser } from "@/lib/session"

import { SongRow } from "../../song-row"

import { ProfileActions } from "./profile-actions"

export default async function UserPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const userId = parseUuid((await params).id)
  const viewer = await getSessionUser()
  const profile =
    userId === null ? null : await getProfile(getDb(), userId, viewer?.id)

  if (!profile) {
    notFound()
  }

  const text = getText(await getRequestLanguage()).profile

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-8">
      <ProfileHero
        name={profile.name}
        imageUrl={profile.imageUrl}
        description={profile.description}
        tags={
          !profile.isPrivate && profile.interests.length > 0 ? (
            <ul aria-label={text.interests} className="flex flex-wrap gap-1.5">
              {profile.interests.map((interest) => (
                <li
                  key={interest}
                  className="rounded-full bg-black/[0.055] px-3 py-1 text-[13px] font-medium text-am-cyan"
                >
                  {interest}
                </li>
              ))}
            </ul>
          ) : null
        }
      >
        <ProfileActions
          key={profile.id}
          userId={profile.id}
          isOwnProfile={profile.id === viewer?.id}
          isFollowing={profile.isFollowing ?? false}
          counts={profile.isPrivate ? null : profile}
        />
      </ProfileHero>

      {profile.isPrivate ? (
        <p className="flex items-center gap-2 pt-10 text-[14px] text-am-secondary-label">
          <Lock className="size-4" strokeWidth={2} />
          {text.private}
        </p>
      ) : (
        <div className="flex flex-col gap-8 pt-10">
          <SongRow
            id="listened"
            title={text.listened}
            songs={profile.listened}
          />
          <SongRow id="liked" title={text.liked} songs={profile.liked} />
          <SongRow
            id="reviewed"
            title={text.reviewed}
            songs={profile.reviewed}
          />
        </div>
      )}
    </main>
  )
}
