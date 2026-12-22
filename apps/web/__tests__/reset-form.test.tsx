import { renderToStaticMarkup } from "react-dom/server"
import { expect, test, vi } from "vitest"

import { getText } from "@workspace/shared/i18n"
import { TextProvider } from "@/components/text-provider"

import { ResetForm } from "../app/(onboarding)/sign-in/reset/reset-form"

vi.mock("next/navigation", () => ({ useRouter: () => ({}) }))

test("ResetForm shows the code boxes, the new password box and Back", () => {
  const html = renderToStaticMarkup(
    <TextProvider text={getText("zh-Hant")}>
      <ResetForm />
    </TextProvider>
  )

  expect(html).toContain("新密碼")
  expect(html).toContain('autoComplete="one-time-code"')
  expect(html).toContain('href="/sign-in"')
})
