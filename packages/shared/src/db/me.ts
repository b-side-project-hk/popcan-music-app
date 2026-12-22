import { eq, sql } from "drizzle-orm"

import type { Db } from "@workspace/shared/db/client"
import { accounts, userInterests, users } from "@workspace/shared/db/schema"
import type { UpdateMe } from "@workspace/shared/schemas/me"
import type { Me } from "@workspace/shared/types"

export async function getMe(db: Db, userId: string): Promise<Me | null> {
  const [user] = await db.select().from(users).where(eq(users.id, userId))
  if (!user) return null

  const interests = await db
    .select({ name: userInterests.name })
    .from(userInterests)
    .where(eq(userInterests.userId, userId))
  const methods = await db
    .select({ providerId: accounts.providerId, password: accounts.password })
    .from(accounts)
    .where(eq(accounts.userId, userId))

  const signInMethods: Me["signInMethods"] = []
  if (methods.some((m) => m.providerId === "credential" && m.password)) {
    signInMethods.push("password")
  }
  if (methods.some((m) => m.providerId === "google")) {
    signInMethods.push("google")
  }

  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    imageUrl: user.imageUrl,
    description: user.description,
    gender: user.gender,
    customGender: user.customGender,
    dateOfBirth: user.dateOfBirth,
    language: user.language,
    visibility: user.visibility,
    notificationsEnabled: user.notificationsEnabled,
    interests: interests.map((i) => i.name).sort(),
    termsAccepted: user.termsAcceptedAt !== null,
    signInMethods,
  }
}

export async function updateMe(
  db: Db,
  userId: string,
  data: UpdateMe
): Promise<void> {
  const { interests, ...fields } = data
  await db.transaction(async (tx) => {
    const [current] = await tx
      .select({ firstName: users.firstName, lastName: users.lastName })
      .from(users)
      .where(eq(users.id, userId))
    const firstName = fields.firstName ?? current?.firstName
    const lastName = fields.lastName ?? current?.lastName
    const changes = { ...fields, updatedAt: new Date() }
    if (fields.firstName || fields.lastName) {
      Object.assign(changes, {
        name: [firstName, lastName].filter(Boolean).join(" "),
      })
    }
    if (fields.gender && fields.gender !== "custom") {
      Object.assign(changes, { customGender: null })
    }
    await tx.update(users).set(changes).where(eq(users.id, userId))

    if (interests) {
      await tx.delete(userInterests).where(eq(userInterests.userId, userId))
      if (interests.length > 0) {
        await tx
          .insert(userInterests)
          .values(interests.map((name) => ({ userId, name })))
      }
    }
  })
}

export async function acceptTerms(db: Db, userId: string): Promise<void> {
  await db
    .update(users)
    .set({ termsAcceptedAt: sql`coalesce(${users.termsAcceptedAt}, now())` })
    .where(eq(users.id, userId))
}
