import { renderToStaticMarkup } from "react-dom/server"
import { expect, test } from "vitest"

import { getText } from "@workspace/shared/i18n"
import { MediaGrid } from "@/components/media-grid"
import { TextProvider } from "@/components/text-provider"

test("each empty page shows its own message in both languages", () => {
  for (const language of ["en", "zh-Hant"] as const) {
    const text = getText(language)
    for (const [kind, message] of [
      ["likes", text.media.noLikes],
      ["listens", text.media.noListens],
    ] as const) {
      const html = renderToStaticMarkup(
        <TextProvider text={text}>
          <MediaGrid kind={kind} firstItems={[]} firstHasMore={false} />
        </TextProvider>
      )
      expect(html).toContain(message)
    }
  }
})

test("each item links to its page", () => {
  const item = { id: 3, title: "Sky", artist: "Amy", imageUrl: null }
  const html = renderToStaticMarkup(
    <MediaGrid
      kind="likes"
      firstItems={[
        { ...item, type: "song" },
        { ...item, type: "album" },
      ]}
      firstHasMore={false}
    />
  )

  expect(html).toContain('href="/song/3"')
  expect(html).toContain('href="/album/3"')
})
