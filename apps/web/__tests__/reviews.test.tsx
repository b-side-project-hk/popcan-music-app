import { renderToStaticMarkup } from "react-dom/server"
import { expect, test, vi } from "vitest"

import { getText } from "@workspace/shared/i18n"
import type { MyReview, Review } from "@workspace/shared/types"
import { Reviews } from "@/components/reviews"
import { TextProvider } from "@/components/text-provider"

vi.mock("next/navigation", () => ({ useRouter: () => ({}) }))

const REVIEW: Review = {
  id: "r1",
  user: { id: "u2", name: "Ben Lee", imageUrl: null },
  rating: 4.5,
  text: "Nice chorus",
  likeCount: 5,
  isLiked: true,
  createdAt: "2026-12-19T08:00:00Z",
}

const MINE: MyReview = {
  id: "r2",
  rating: 3.5,
  text: "Good",
  visibility: "public",
}

function render(
  language: "en" | "zh-Hant",
  reviews: Review[],
  myReview: MyReview | null = null
) {
  return renderToStaticMarkup(
    <TextProvider text={getText(language)}>
      <Reviews
        target={{ songId: 1 }}
        first={{ reviews, hasMore: false }}
        myReview={myReview}
        myDraft={null}
        media={{ title: "Sky", imageUrl: null }}
      />
    </TextProvider>
  )
}

test("a review shows the writer, stars, text and likes", () => {
  const html = render("en", [REVIEW])

  expect(html).toContain('href="/user/u2"')
  expect(html).toContain("Ben Lee")
  expect(html).toContain('aria-label="4.5 out of 5 stars"')
  expect(html).toContain("Nice chorus")
  expect(html).toContain('aria-label="Unlike review" aria-pressed="true"')
  expect(html).toContain(">5</span>")
  expect(html).not.toContain(getText("en").song.noReviews)
})

test("no reviews shows a message in both languages", () => {
  for (const language of ["en", "zh-Hant"] as const) {
    expect(render(language, [])).toContain(getText(language).song.noReviews)
  }
})

test("only a user with a review sees their stars and can delete it", () => {
  const text = getText("zh-Hant").song
  const mine = render("zh-Hant", [], MINE)
  const none = render("zh-Hant", [])

  expect(mine).toContain(text.deleteReview)
  expect(mine).toContain('aria-checked="true" aria-label="給 3.5 星"')
  expect(none).not.toContain(text.deleteReview)
  expect(none).not.toContain('aria-checked="true"')
})
