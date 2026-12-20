import { ProfileSidebar } from "@/components/profile-sidebar"
import { redirectToMissingStep } from "@/lib/sign-in-step"

import { AddButton } from "./add-button"

export default async function ProfileLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await redirectToMissingStep()

  return (
    <>
      <ProfileSidebar />
      {children}
      <AddButton />
    </>
  )
}
