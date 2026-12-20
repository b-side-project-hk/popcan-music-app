import { ProfileSidebar } from "@/components/profile-sidebar"
import { redirectToSignIn } from "@/lib/sign-in-step"

import { AddButton } from "./add-button"

export default async function ProfileLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await redirectToSignIn()

  return (
    <>
      <ProfileSidebar />
      {children}
      <AddButton />
    </>
  )
}
