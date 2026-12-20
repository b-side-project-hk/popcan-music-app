import { cookies } from "next/headers"

import {
  getLanguage,
  LANGUAGE_COOKIE,
  type Language,
} from "@workspace/shared/i18n"
import { getSessionUser } from "@/lib/session"

// A signed-in user gets the language of their account. Others get the cookie.
export async function getRequestLanguage(): Promise<Language> {
  const user = await getSessionUser()
  if (user) return getLanguage(user.language as string)
  return getLanguage((await cookies()).get(LANGUAGE_COOKIE)?.value)
}
