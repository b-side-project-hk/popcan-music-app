import { renderToStaticMarkup } from "react-dom/server"
import { expect, test } from "vitest"

import { Artwork } from "@/components/artwork"

test("Artwork shows the picture without our resizer", () => {
  const picture = "/mock-images/img-article-1591.jpg"
  const html = renderToStaticMarkup(
    <Artwork imageUrl={picture} className="size-11" />
  )

  expect(html).toContain(`src="${picture}"`)
  expect(html).not.toContain("/_next/image")
})

test("Artwork shows a default picture when imageUrl is null", () => {
  const html = renderToStaticMarkup(
    <Artwork imageUrl={null} className="size-11" />
  )

  expect(html).not.toContain("<img")
  expect(html).toContain("<svg")
})
