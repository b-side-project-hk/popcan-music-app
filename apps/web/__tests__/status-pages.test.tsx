import { renderToStaticMarkup } from "react-dom/server"
import { expect, test, vi } from "vitest"

import { getText } from "@workspace/shared/i18n"
import { TextProvider } from "@/components/text-provider"
import Error from "@/app/error"
import NotFound from "@/app/not-found"

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
  }: {
    href: string
    children: React.ReactNode
  }) => <a href={href}>{children}</a>,
}))

test("NotFound shows a link to home in both languages", () => {
  const english = renderToStaticMarkup(
    <TextProvider text={getText("en")}>
      <NotFound />
    </TextProvider>
  )
  const chinese = renderToStaticMarkup(
    <TextProvider text={getText("zh-Hant")}>
      <NotFound />
    </TextProvider>
  )

  expect(english).toContain("Page not found")
  expect(english).toContain('href="/"')
  expect(chinese).toContain("找不到頁面")
})

test("Error shows a Try again button and no technical details", () => {
  const html = renderToStaticMarkup(
    <TextProvider text={getText("zh-Hant")}>
      <Error retry={() => {}} />
    </TextProvider>
  )

  expect(html).toContain("再試一次")
  expect(html).not.toContain("digest")
})
