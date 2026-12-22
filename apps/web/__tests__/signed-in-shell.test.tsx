import { renderToStaticMarkup } from "react-dom/server"
import { expect, test, vi } from "vitest"

import { Dialog } from "@workspace/ui/components/dialog"
import { FavoriteButton } from "@/components/favorite-button"
import { FeedbackProvider } from "@/components/feedback-provider"
import { Header } from "@/components/header"
import { UserProvider } from "@/components/user-provider"

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: () => {}, refresh: () => {} }),
}))

function renderHeader(user: { imageUrl: string | null } | null) {
  return renderToStaticMarkup(
    <UserProvider user={user}>
      <Dialog>
        <Header sidebarCollapsed={false} onToggleSidebar={() => {}} />
      </Dialog>
    </UserProvider>
  )
}

test("Header shows a Sign in button when signed out", () => {
  const html = renderHeader(null)

  expect(html).toContain('href="/sign-in"')
  expect(html).toContain("Sign in")
  expect(html).not.toContain('aria-label="Account"')
})

test("Header shows the account icon and no Sign in button when signed in", () => {
  const html = renderHeader({ imageUrl: null })

  expect(html).toContain('aria-label="Account"')
  expect(html).not.toContain("Sign in")
})

test("FeedbackProvider renders a status region for the toast", () => {
  const html = renderToStaticMarkup(
    <FeedbackProvider>
      <FavoriteButton />
    </FeedbackProvider>
  )

  expect(html).toContain('role="status"')
  expect(html).toContain('aria-label="Like"')
})
