import { redirectToSignIn } from "@/lib/sign-in-step"

import { AddButton } from "./add-button"

export default async function ProfileLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await redirectToSignIn()

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      {children}
      <div className="sticky bottom-0 z-30 flex justify-end border-t border-border bg-background px-5 py-3 lg:contents">
        <AddButton />
      </div>
    </div>
  )
}
