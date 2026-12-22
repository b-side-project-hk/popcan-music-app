import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { getFeed } from "@workspace/shared/db/feed"
import { getText, type Language } from "@workspace/shared/i18n"
import type { FeedItem } from "@workspace/shared/types"
import SocialPage from "@/app/(main)/social/page"
import { TextProvider } from "@/components/text-provider"
import { getRequestLanguage } from "@/lib/language"
import { getSessionUser } from "@/lib/session"
import { timeAgo } from "@/lib/time-ago"

vi.mock("next/navigation", () => ({ useRouter: () => ({}) }))
vi.mock("@/lib/session", () => ({ getSessionUser: vi.fn() }))
vi.mock("@/lib/language", () => ({ getRequestLanguage: vi.fn() }))
vi.mock("@workspace/shared/db/client", () => ({ getDb: vi.fn() }))
vi.mock("@workspace/shared/db/feed", () => ({ getFeed: vi.fn() }))

const NOW = "2026-12-20T08:00:00Z"

const base = {
  user: { id: "u2", name: "Ben Lee", imageUrl: null },
  createdAt: "2026-12-19T08:00:00Z",
}
const media = {
  type: "song",
  id: 101,
  title: "Sky",
  artist: "Amy",
  imageUrl: null,
} as const

const ITEMS: FeedItem[] = [
  {
    ...base,
    type: "review",
    media,
    review: {
      id: "r1",
      rating: 4.5,
      text: "Nice chorus",
      likeCount: 5,
      isLiked: true,
    },
  },
  { ...base, type: "like", media: { ...media, type: "album", id: 20 } },
  { ...base, type: "listen", media },
  {
    ...base,
    type: "follow",
    followed: { id: "u3", name: "Cat", imageUrl: null },
  },
  { ...base, type: "playlist", playlist: { id: "p1", name: "Night Drive" } },
]

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(NOW) })
  vi.mocked(getSessionUser).mockResolvedValue({ id: "u1" } as never)
  vi.mocked(getFeed).mockResolvedValue({ items: ITEMS, hasMore: false })
})

afterEach(() => {
  vi.useRealTimers()
})

async function render(language: Language) {
  vi.mocked(getRequestLanguage).mockResolvedValue(language)
  const page = await SocialPage()
  return renderToStaticMarkup(
    <TextProvider text={getText(language)}>{page}</TextProvider>
  )
}

describe("the Social page", () => {
  test("shows each kind of item, in both languages", async () => {
    for (const language of ["en", "zh-Hant"] as const) {
      const { social, timeAgo: time } = getText(language)
      const html = await render(language)

      for (const action of [
        social.reviewed,
        social.liked,
        social.listened,
        social.followed,
        social.created,
      ]) {
        expect(html).toContain(` ${action}</span>`)
      }
      expect(html).toContain(`>${time.days.replace("{count}", "1")}</time>`)
      expect(html).toContain("Nice chorus")
      expect(html).toContain('aria-pressed="true"')
    }
  })

  test("links names, photos, songs, albums and playlists", async () => {
    const html = await render("en")
    for (const href of [
      "/user/u2",
      "/user/u3",
      "/song/101",
      "/album/20",
      "/playlists/p1",
    ]) {
      expect(html).toContain(`href="${href}"`)
    }
  })

  test("says when the list is empty, in both languages", async () => {
    vi.mocked(getFeed).mockResolvedValue({ items: [], hasMore: false })
    for (const language of ["en", "zh-Hant"] as const) {
      expect(await render(language)).toContain(getText(language).social.empty)
    }
  })

  test("asks a signed-out visitor to sign in, in both languages", async () => {
    vi.mocked(getSessionUser).mockResolvedValue(null as never)
    vi.mocked(getFeed).mockClear()
    for (const language of ["en", "zh-Hant"] as const) {
      const text = getText(language)
      const html = await render(language)

      expect(html).toContain(text.social.signedOut)
      expect(html).toContain('href="/sign-in"')
      expect(html).toContain(`>${text.header.signIn}<`)
    }
    expect(getFeed).not.toHaveBeenCalled()
  })
})

test("timeAgo gives the short form", () => {
  const ago = (seconds: number) =>
    timeAgo(
      new Date(Date.parse(NOW) - seconds * 1000).toISOString(),
      getText("en").timeAgo
    )

  expect([30, 300, 3600, 2 * 86400, 7 * 86400, 70 * 86400].map(ago)).toEqual([
    "now",
    "5m",
    "1h",
    "2d",
    "1w",
    "10w",
  ])
})
