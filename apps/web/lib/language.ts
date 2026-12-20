import { cookies, headers } from "next/headers"

import { getCurrentUser } from "@workspace/shared/auth/auth"
import {
  getLanguage,
  LANGUAGE_COOKIE,
  type Language,
} from "@workspace/shared/i18n"

// A signed-in user gets the language of their account. Others get the cookie.
export async function getRequestLanguage(): Promise<Language> {
  const user = await getCurrentUser(await headers())
  if (user) return getLanguage(user.language as string)
  return getLanguage((await cookies()).get(LANGUAGE_COOKIE)?.value)
}
