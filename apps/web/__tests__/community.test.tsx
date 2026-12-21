import { renderToStaticMarkup } from "react-dom/server"
import { expect, test, vi } from "vitest"

import { getText, type Language } from "@workspace/shared/i18n"
import { CommunityTabs } from "@/app/profile/community/community-tabs"
import { TextProvider } from "@/components/text-provider"

vi.mock("next/navigation", () => ({ useRouter: () => ({}) }))

const BEN = { id: "u2", name: "Ben Lee", imageUrl: null }

function render(language: Language, users: (typeof BEN)[]) {
  return renderToStaticMarkup(
    <TextProvider text={getText(language)}>
      <CommunityTabs following={{ users, hasMore: false }} />
    </TextProvider>
  )
}

test("the page starts on Following and links to the member's profile", () => {
  const html = render("en", [BEN])

  expect(html).toMatch(/aria-selected="true"[^>]*>Following</)
  expect(html).toContain(">Followers<")
  expect(html).toContain(">Blocked<")
  expect(html).toContain(">1</span>")
  expect(html).toContain("Ben Lee")
  expect(html).toContain('href="/user/u2"')
  expect(html).toContain("Go to Profile")
  expect(html).not.toContain("following anyone")
})

test("an empty list shows its message in both languages", () => {
  expect(render("en", [])).toContain("You aren&#x27;t following anyone yet.")
  expect(render("zh-Hant", [])).toContain(
    getText("zh-Hant").community.noFollowing
  )
})
