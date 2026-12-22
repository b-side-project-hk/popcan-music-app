import { LANGUAGE_COOKIE, type Language } from "@workspace/shared/i18n"

const COOKIE_SECONDS = 60 * 60 * 24 * 365

// Signed-out pages read the language from this cookie.
function saveLanguageCookie(language: Language) {
  return cookieStore.set({
    name: LANGUAGE_COOKIE,
    value: language,
    path: "/",
    expires: Date.now() + COOKIE_SECONDS * 1000,
  })
}

export { saveLanguageCookie }
