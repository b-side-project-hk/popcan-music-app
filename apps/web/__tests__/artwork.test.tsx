import { renderToStaticMarkup } from "react-dom/server"
import { expect, test } from "vitest"

import { Artwork } from "@/components/artwork"

test("Artwork shows the picture when there is one", () => {
  const html = renderToStaticMarkup(
    <Artwork imageUrl="/mock-images/img-article-1591.jpg" className="size-11" />
  )

  expect(html).toContain("<img")
  expect(html).toContain("img-article-1591.jpg")
})

test("Artwork shows a default picture when imageUrl is null", () => {
  const html = renderToStaticMarkup(
    <Artwork imageUrl={null} className="size-11" />
  )

  expect(html).not.toContain("<img")
  expect(html).toContain("<svg")
})
