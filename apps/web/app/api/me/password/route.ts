import { getCurrentUser, setFirstPassword } from "@workspace/shared/auth/auth"
import { setPasswordSchema } from "@workspace/shared/schemas/me"

export async function POST(request: Request) {
  const user = await getCurrentUser(request.headers)
  if (!user) {
    return Response.json({ error: "Not signed in" }, { status: 401 })
  }
  const body = setPasswordSchema.safeParse(
    await request.json().catch(() => null)
  )
  if (
    !body.success ||
    !(await setFirstPassword(request.headers, body.data.newPassword))
  ) {
    return Response.json({ error: "Invalid password" }, { status: 400 })
  }
  return new Response(null, { status: 204 })
}
