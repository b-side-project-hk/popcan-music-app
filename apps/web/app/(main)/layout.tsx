import { Sidebar } from "@/components/sidebar"
import { redirectToMissingStep } from "@/lib/sign-in-step"

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await redirectToMissingStep()

  return (
    <>
      <Sidebar />
      {children}
    </>
  )
}
