import { getCurrentUser } from "@workspace/shared/auth/auth"
import { getDb } from "@workspace/shared/db/client"
import { searchAll } from "@workspace/shared/db/search"
import { searchQuerySchema } from "@workspace/shared/schemas/search"

export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams)
  const query = searchQuerySchema.safeParse(params)
  if (!query.success) {
    return Response.json({ error: "Invalid search" }, { status: 400 })
  }
  const user = await getCurrentUser(request.headers)
  return Response.json(await searchAll(getDb(), query.data, user?.id))
}
