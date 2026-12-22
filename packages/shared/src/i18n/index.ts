import { en } from "@workspace/shared/i18n/en"
import { zhHant } from "@workspace/shared/i18n/zh-hant"

export const LANGUAGE_COOKIE = "language"
export const DEFAULT_LANGUAGE = "en"

export type Language = "en" | "zh-Hant"
export type Text = typeof en

const TEXT_BY_LANGUAGE: Record<Language, Text> = {
  en,
  "zh-Hant": zhHant,
}

export function getLanguage(cookieValue: string | undefined): Language {
  return cookieValue === "zh-Hant" ? "zh-Hant" : DEFAULT_LANGUAGE
}

export function getText(language: Language): Text {
  return TEXT_BY_LANGUAGE[language]
}
