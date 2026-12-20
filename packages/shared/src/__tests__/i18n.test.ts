import { expect, test } from "vitest"

import { getLanguage, getText } from "@workspace/shared/i18n"

test("getLanguage returns zh-Hant for the zh-Hant cookie", () => {
  expect(getLanguage("zh-Hant")).toBe("zh-Hant")
})

test("getLanguage returns English with no cookie", () => {
  expect(getLanguage(undefined)).toBe("en")
})

test("getLanguage returns English for an unknown value", () => {
  expect(getLanguage("fr")).toBe("en")
  expect(getLanguage("zh-hant")).toBe("en")
  expect(getLanguage("")).toBe("en")
})

test("getText returns different text for each language", () => {
  expect(getText("en").sidebar.home).toBe("Home")
  expect(getText("zh-Hant").sidebar.home).toBe("首頁")
})
