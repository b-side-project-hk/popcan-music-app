import { renderToStaticMarkup } from "react-dom/server"
import { expect, test } from "vitest"

import { MemberAvatar } from "@/components/member-avatar"

test("MemberAvatar shows the first letter of the name when there is no photo", () => {
  const html = renderToStaticMarkup(
    <MemberAvatar name="robin hale" imageUrl={null} className="size-8" />
  )

  expect(html).toContain(">R<")
  expect(html).not.toContain("<img")
})

test("MemberAvatar shows the photo without our resizer", () => {
  const photo = "/mock-images/img-article-1591.jpg"
  const html = renderToStaticMarkup(
    <MemberAvatar name="Robin Hale" imageUrl={photo} className="size-8" />
  )

  expect(html).toContain(`src="${photo}"`)
  expect(html).not.toContain("/_next/image")
  expect(html).not.toContain(">R<")
})
