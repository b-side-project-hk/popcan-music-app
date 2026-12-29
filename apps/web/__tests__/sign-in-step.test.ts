import { expect, test } from "vitest"

import type { Me } from "@workspace/shared/types"
import { findSignInStep } from "@/lib/sign-in-step"

const done: Me = {
  id: "u1",
  email: "amy@mail.com",
  name: "Amy Chan",
  imageUrl: null,
  description: null,
  gender: "prefer_not_to_say",
  customGender: null,
  dateOfBirth: null,
  language: "en",
  visibility: "public",
  notificationsEnabled: true,
  interests: [],
  termsAccepted: true,
  signInMethods: ["password"],
}

test("a signed-out user is on the sign-in page", () => {
  expect(findSignInStep(null)).toBe("/sign-in")
})

test("a user without a password or Google needs the password step", () => {
  expect(findSignInStep({ ...done, signInMethods: [] })).toBe("/sign-in/verify")
})

test("a user who has not agreed needs the terms step", () => {
  expect(findSignInStep({ ...done, termsAccepted: false })).toBe(
    "/sign-in/terms"
  )
})

test("a user without a name needs the name step", () => {
  expect(findSignInStep({ ...done, name: "" })).toBe("/sign-in/name")
})

test("a finished user has no missing step", () => {
  expect(findSignInStep(done)).toBeNull()
})
