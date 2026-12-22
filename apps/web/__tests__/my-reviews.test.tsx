import { renderToStaticMarkup } from "react-dom/server"
import { expect, test, vi } from "vitest"

import { getText, type Language } from "@workspace/shared/i18n"
import type { UserDraft, UserReview } from "@workspace/shared/types"
import { DraftList } from "@/app/profile/reviews/draft-list"
import { ReviewList } from "@/app/profile/reviews/review-list"
import { ReviewTabs } from "@/app/profile/reviews/review-tabs"
import { TextProvider } from "@/components/text-provider"

vi.mock("next/navigation", () => ({ useRouter: () => ({}) }))

const REVIEW: UserReview = {
  id: "r1",
  media: {
    type: "album",
    id: 20,
    title: "Sky",
    artist: "Amy",
    imageUrl: null,
  },
  user: { id: "u2", name: "Ben Lee" },
  rating: 4.5,
  text: "Nice chorus",
  visibility: "public",
  likeCount: 5,
}

const DRAFT: UserDraft = {
  id: "d1",
  media: { type: "song", id: 101, title: "Sea", artist: "Bo", imageUrl: null },
  rating: null,
  text: "Half done",
  visibility: "public",
  updatedAt: "2026-12-19T08:00:00Z",
}

const EMPTY = { reviews: [], hasMore: false }

function render(language: Language, node: React.ReactNode) {
  return renderToStaticMarkup(
    <TextProvider text={getText(language)}>{node}</TextProvider>
  )
}

test("the tabs start with Written, in both languages", () => {
  for (const language of ["en", "zh-Hant"] as const) {
    const text = getText(language).myReviews
    const html = render(
      language,
      <ReviewTabs written={EMPTY} liked={EMPTY} drafts={[]} />
    )

    expect(html).toMatch(
      new RegExp(`aria-selected="true"[^>]*>${text.tabs.written}<`)
    )
    expect(html.indexOf(`>${text.tabs.written}<`)).toBeLessThan(
      html.indexOf(`>${text.tabs.liked}<`)
    )
    expect(html).toContain(`>${text.tabs.draft}<`)
  }
})

test("a review shows its number, media, text, stars and likes", () => {
  const html = render(
    "en",
    <ReviewList type="written" first={{ reviews: [REVIEW], hasMore: false }} />
  )

  expect(html).toContain('href="/album/20"')
  expect(html).toContain(">1</span>")
  expect(html).toContain("Sky")
  expect(html).toContain("Amy")
  expect(html).toContain("Nice chorus")
  expect(html).toContain('aria-label="4.5 out of 5 stars"')
  expect(html).toContain("5 likes")
  expect(html).not.toContain("Ben Lee")
})

test("likes are counted in words and only Liked shows the writer", () => {
  const reviews = [0, 1].map((likeCount) => ({
    ...REVIEW,
    id: `r${likeCount}`,
    likeCount,
  }))
  const html = render(
    "en",
    <ReviewList type="liked" first={{ reviews, hasMore: false }} />
  )

  expect(html).toContain("No likes yet")
  expect(html).toContain("1 like<")
  expect(html).toContain("Review by Ben Lee")
})

test("a draft without stars can be opened and deleted", () => {
  const html = render("en", <DraftList drafts={[DRAFT]} />)

  expect(html).toContain("Half done")
  expect(html).toContain(">Sea</button>")
  expect(html).toContain('aria-label="Delete the draft of Sea"')
  expect(html).not.toContain("out of 5 stars")
})

test("each tab has its own empty message", () => {
  for (const language of ["en", "zh-Hant"] as const) {
    const text = getText(language).myReviews
    expect(
      render(language, <ReviewList type="written" first={EMPTY} />)
    ).toContain(render(language, text.noWritten))
    expect(
      render(language, <ReviewList type="liked" first={EMPTY} />)
    ).toContain(render(language, text.noLiked))
    expect(render(language, <DraftList drafts={[]} />)).toContain(
      render(language, text.noDrafts)
    )
  }
})
