import { ProfileSidebar } from "@/components/profile-sidebar"

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ProfileSidebar />
      {children}
    </>
  )
}
