import { renderToStaticMarkup } from "react-dom/server"
import { expect, test, vi } from "vitest"

import { getText } from "@workspace/shared/i18n"
import { Sidebar } from "@/components/sidebar"
import { TextProvider } from "@/components/text-provider"

vi.mock("next/navigation", () => ({ usePathname: () => "/" }))

test("Sidebar shows the text it is given", () => {
  const html = renderToStaticMarkup(
    <TextProvider text={getText("zh-Hant")}>
      <Sidebar language="zh-Hant" />
    </TextProvider>
  )

  expect(html).toContain("首頁")
  expect(html).toContain("播放清單")
  expect(html).toContain("條款")
  expect(html).toContain("私隱")
  expect(html).not.toContain("Playlists")
})

test("Sidebar shows English text by default", () => {
  const html = renderToStaticMarkup(<Sidebar language="en" />)

  expect(html).toContain("Home")
  expect(html).toContain("Playlists")
  expect(html).toContain("Terms")
  expect(html).toContain("Privacy")
})
