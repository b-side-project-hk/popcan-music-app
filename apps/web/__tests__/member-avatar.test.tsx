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

test("MemberAvatar shows the photo when there is one", () => {
  const html = renderToStaticMarkup(
    <MemberAvatar
      name="Robin Hale"
      imageUrl="/mock-images/img-article-1591.jpg"
      className="size-8"
    />
  )

  expect(html).toContain("<img")
  expect(html).toContain("img-article-1591.jpg")
  expect(html).not.toContain(">R<")
})

test("MemberAvatar loads photos from other sites without our resizer", () => {
  const photo = "https://image-cdn-fa.spotifycdn.com/image/abc"
  const html = renderToStaticMarkup(
    <MemberAvatar name="Artist" imageUrl={photo} className="size-11" />
  )

  expect(html).toContain(`src="${photo}"`)
  expect(html).not.toContain("/_next/image")
})
