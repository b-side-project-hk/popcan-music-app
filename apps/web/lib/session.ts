import { cache } from "react"
import { headers } from "next/headers"

import { getCurrentUser } from "@workspace/shared/auth/auth"

// React cache makes this read the session once per page load.
export const getSessionUser = cache(async () => getCurrentUser(await headers()))
