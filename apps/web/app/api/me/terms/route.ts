import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { acceptTerms } from "@workspace/shared/db/me"

export async function POST(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  await acceptTerms(getDb(), user.id)
  return new Response(null, { status: 204 })
}
