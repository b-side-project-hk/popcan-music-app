import { ProfileSidebar } from "@/components/profile-sidebar"

import { AddButton } from "./add-button"

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <ProfileSidebar />
      {children}
      <AddButton />
    </>
  )
}
