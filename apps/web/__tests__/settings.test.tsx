import { renderToStaticMarkup } from "react-dom/server"
import { expect, test, vi } from "vitest"

import { getText, type Language } from "@workspace/shared/i18n"
import type { Me } from "@workspace/shared/types"
import { Dialog } from "@workspace/ui/components/dialog"
import {
  getChanges,
  getErrors,
  toDraft,
  undoValues,
  type SettingsDraft,
  type SettingsErrors,
} from "@/components/settings-draft"
import { SettingsForm } from "@/components/settings-form"
import {
  changePassword,
  EMPTY_PASSWORD,
  getPasswordErrors,
  getPasswordMessage,
  type PasswordErrors,
} from "@/components/settings-password"
import { SettingsPasswordFields } from "@/components/settings-password-fields"
import { saveSettings } from "@/components/settings-save"
import { SettingsSecurityTab } from "@/components/settings-security-tab"
import {
  SettingsLanguageTab,
  SettingsNotificationTab,
  SettingsPrivacyTab,
} from "@/components/settings-preference-tabs"
import { SettingsProfileTab } from "@/components/settings-profile-tab"
import { TextProvider } from "@/components/text-provider"

vi.mock("next/navigation", () => ({ useRouter: () => ({}) }))
const changePasswordRequest = vi.hoisted(() => vi.fn())
vi.mock("@/lib/auth-client", () => ({
  authClient: { changePassword: changePasswordRequest },
}))

const ME: Me = {
  id: "u1",
  email: "amy@example.com",
  firstName: "Amy",
  lastName: "Chan",
  imageUrl: null,
  description: "I love jazz",
  gender: "custom",
  customGender: "My text",
  dateOfBirth: "2000-01-31",
  language: "en",
  visibility: "followers",
  notificationsEnabled: true,
  interests: ["Jazz", "Rock"],
  termsAccepted: true,
  signInMethods: ["password"],
}

function render(language: Language, node: React.ReactNode) {
  return renderToStaticMarkup(
    <TextProvider text={getText(language)}>
      <Dialog open>{node}</Dialog>
    </TextProvider>
  )
}

function changesOf(values: Partial<SettingsDraft>) {
  return getChanges(ME, { ...toDraft(ME), ...values })
}

test("the form shows the saved values and every tab in both languages", () => {
  for (const language of ["en", "zh-Hant"] as const) {
    const text = getText(language).settings
    const html = render(language, <SettingsForm me={ME} />)

    for (const tab of Object.values(text.tabs)) expect(html).toContain(tab)
    for (const value of ["Amy", "Chan", "amy@example.com", "My text"]) {
      expect(html).toContain(value)
    }
    expect(html).toContain('value="31/01/2000"')
    expect(html).toContain("I love jazz")
    expect(html).toContain("Rock")
    expect(html).toContain(text.preview)
  }
})

test("the other tabs show the saved values in both languages", () => {
  for (const language of ["en", "zh-Hant"] as const) {
    const text = getText(language)
    const props = { draft: toDraft(ME), onChange: () => {} }

    expect(render(language, <SettingsLanguageTab {...props} />)).toContain(
      "English"
    )
    expect(render(language, <SettingsPrivacyTab {...props} />)).toContain(
      text.visibility.followers
    )
    const notification = render(
      language,
      <SettingsNotificationTab {...props} />
    )
    expect(notification).toContain(text.settings.notifications)
    expect(notification).toContain('checked=""')
  }
})

test("the preview button opens the user's own profile", () => {
  expect(render("en", <SettingsForm me={ME} />)).toContain('href="/user/u1"')
})

test("a wrong field shows its error in both languages", () => {
  for (const language of ["en", "zh-Hant"] as const) {
    const text = getText(language).settings
    const tab = (errors: SettingsErrors) =>
      render(
        language,
        <SettingsProfileTab
          userId={ME.id}
          email={ME.email}
          draft={toDraft(ME)}
          errors={errors}
          onType={() => {}}
          onPick={async () => true}
        />
      )

    expect(tab({})).not.toContain('role="alert"')
    expect(tab({ firstName: true })).toContain(
      text.nameError.replace("{max}", "50")
    )
    expect(tab({ customGender: true })).toContain(
      text.customGenderError.replace("{max}", "50")
    )
    expect(tab({ dateOfBirth: true })).toContain(text.dateError)
    expect(tab({ description: true })).toContain(text.descriptionError)
    expect(tab({ interests: true })).toContain(text.interestsError)
  }
})

test("nothing changes until a value differs from the saved one", () => {
  expect(changesOf({})).toEqual({})
  expect(changesOf({ firstName: " Amy " })).toEqual({})
  expect(changesOf({ interests: ["Rock", "Jazz"] })).toEqual({})
})

test("removing the picture sends null, and a new one waits for upload", () => {
  const me = { ...ME, imageUrl: "https://img.example.com/a.jpg" }
  const draft = toDraft(me)
  expect(getChanges(me, { ...draft, imageUrl: null })).toEqual({
    imageUrl: null,
  })
  expect(
    getChanges(me, { ...draft, imageUrl: "data:image/jpeg;base64,AA==" })
  ).toEqual({})
  expect(changesOf({ imageUrl: null })).toEqual({})
})

test("the changes of all tabs are sent together", () => {
  expect(
    changesOf({
      firstName: "May",
      dateOfBirth: "01/02/1999",
      language: "zh-Hant",
      visibility: "only_me",
      notificationsEnabled: false,
      interests: ["Jazz"],
    })
  ).toEqual({
    firstName: "May",
    dateOfBirth: "1999-02-01",
    language: "zh-Hant",
    visibility: "only_me",
    notificationsEnabled: false,
    interests: ["Jazz"],
  })
})

test("only the given values are saved", async () => {
  const request = vi.fn(async () => Response.json({ ...ME, firstName: "May" }))
  vi.stubGlobal("fetch", request)

  expect(await saveSettings(ME, { firstName: "Amy" })).toBe(ME)
  expect(request).not.toHaveBeenCalled()

  const saved = await saveSettings(ME, { firstName: "May" })
  expect(saved).toEqual({ ...ME, firstName: "May" })
  expect(request).toHaveBeenCalledWith(
    "/api/me",
    expect.objectContaining({ method: "PATCH", body: '{"firstName":"May"}' })
  )
  vi.unstubAllGlobals()
})

test("a failed save says what went wrong", async () => {
  vi.stubGlobal("fetch", async () => new Response(null, { status: 500 }))
  expect(await saveSettings(ME, { language: "zh-Hant" })).toBe("saveFailed")
  expect(
    await saveSettings(ME, { imageUrl: "data:image/jpeg;base64,AA==" })
  ).toBe("uploadFailed")
  vi.unstubAllGlobals()
})

test("a failed choice goes back to the saved one, but a newer one stays", () => {
  const draft = { ...toDraft(ME), visibility: "only_me" as const }
  expect(undoValues(draft, { visibility: "only_me" }, ME)).toEqual(toDraft(ME))
  expect(undoValues(draft, { visibility: "public" }, ME)).toEqual(draft)
})

test("the custom gender text is sent with its gender", () => {
  expect(changesOf({ customGender: "Other" })).toEqual({
    gender: "custom",
    customGender: "Other",
  })
  expect(changesOf({ customGender: "" })).toEqual({
    gender: "custom",
    customGender: null,
  })
  expect(changesOf({ gender: "male" })).toEqual({ gender: "male" })
  expect(getErrors(changesOf({ customGender: "Other" }))).toEqual({})
})

test("an empty date of birth removes it", () => {
  const changes = changesOf({ dateOfBirth: "" })
  expect(changes).toEqual({ dateOfBirth: null })
  expect(getErrors(changes)).toEqual({})
})

test.each([
  "31/02/2000",
  "01/13/2000",
  "32/01/2000",
  "01/01/0000",
  "01/01/2999",
  "1/1/2000",
  "2000-01-31",
  "abc",
])("the date of birth %s is wrong", (dateOfBirth) => {
  expect(getErrors(changesOf({ dateOfBirth }))).toEqual({ dateOfBirth: true })
})

test("today is not in the past", () => {
  const today = new Date().toISOString().slice(0, 10)
  const dateOfBirth = today.split("-").reverse().join("/")
  expect(getErrors(changesOf({ dateOfBirth }))).toEqual({ dateOfBirth: true })
})

test("each wrong field gets its own error", () => {
  const changes = changesOf({
    firstName: " ",
    lastName: "a".repeat(51),
    description: "a".repeat(251),
    customGender: "a".repeat(51),
    interests: ["Jazz", "jazz"],
  })
  expect(getErrors(changes)).toEqual({
    firstName: true,
    lastName: true,
    description: true,
    customGender: true,
    interests: true,
  })
})

function renderSecurity(
  language: Language,
  signInMethods: Me["signInMethods"]
) {
  return render(
    language,
    <SettingsSecurityTab
      signInMethods={signInMethods}
      onPasswordCreated={() => {}}
    />
  )
}

test("a user with a password can change it, turn on Google and delete", () => {
  for (const language of ["en", "zh-Hant"] as const) {
    const text = getText(language).settings
    const html = renderSecurity(language, ["password"])

    for (const label of [
      text.changePassword,
      text.turnOnGoogle,
      text.deleteAccount,
    ]) {
      expect(html).toContain(label)
    }
    expect(html).not.toContain(text.signInMethod)
  }
})

test("the tab shows that Google is on", () => {
  for (const language of ["en", "zh-Hant"] as const) {
    const text = getText(language).settings
    const html = renderSecurity(language, ["password", "google"])
    expect(html).toContain(text.googleOn)
    expect(html).not.toContain(text.turnOnGoogle)
  }
})

test("a Google-only user sees the method and can create a password", () => {
  for (const language of ["en", "zh-Hant"] as const) {
    const text = getText(language)
    const html = renderSecurity(language, ["google"])
    expect(html).toContain(text.settings.signInMethod)
    expect(html).toContain(text.signIn.createPassword)
    expect(html).not.toContain(text.settings.changePassword)
  }
})

test("each password error shows in both languages", () => {
  for (const language of ["en", "zh-Hant"] as const) {
    const text = getText(language)
    for (const [field, error] of [
      ["current", "wrongPassword"],
      ["current", "tooManyTries"],
      ["next", "passwordTooShort"],
      ["next", "passwordTooLong"],
      ["next", "passwordWeak"],
      ["confirm", "passwordMismatch"],
    ] as const) {
      const errors: PasswordErrors = { [field]: error }
      const html = render(
        language,
        <SettingsPasswordFields
          draft={EMPTY_PASSWORD}
          errors={errors}
          onChange={() => {}}
        />
      )
      // The message sits after its own field and before the next one.
      const labels = [
        text.settings.currentPassword,
        text.settings.newPassword,
        text.settings.confirmPassword,
      ]
      const index = ["current", "next", "confirm"].indexOf(field)
      const message = html.indexOf('role="alert"')
      expect(message).toBeGreaterThan(html.indexOf(labels[index]!))
      if (index < 2) {
        expect(message).toBeLessThan(html.indexOf(labels[index + 1]!))
      }
      expect(html).toContain(
        renderToStaticMarkup(<>{getPasswordMessage(text, error)}</>)
      )
    }
  }
})

test("the new passwords are checked before saving", () => {
  const long = "a".repeat(12)
  const check = (current: string, next: string, confirm: string) =>
    getPasswordErrors({ current, next, confirm })

  expect(check("old", long, long)).toEqual({})
  expect(check("", long, long)).toEqual({ current: "wrongPassword" })
  expect(check("old", "short", "short")).toEqual({ next: "passwordTooShort" })
  expect(check("old", "a".repeat(129), "a".repeat(129))).toEqual({
    next: "passwordTooLong",
  })
  expect(check("old", long, `${long}b`)).toEqual({
    confirm: "passwordMismatch",
  })
})

test.each([
  [null, null],
  [{ status: 429 }, { current: "tooManyTries" }],
  [{ status: 400, code: "INVALID_PASSWORD" }, { current: "wrongPassword" }],
  [{ status: 400, code: "PASSWORD_COMPROMISED" }, { next: "passwordWeak" }],
  [{ status: 500 }, "failed"],
])("the server answer %j goes to the right field", async (error, expected) => {
  changePasswordRequest.mockResolvedValue({ error })
  expect(await changePassword(EMPTY_PASSWORD)).toEqual(expected)
})
