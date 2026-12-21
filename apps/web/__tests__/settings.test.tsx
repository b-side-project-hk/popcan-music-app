import { renderToStaticMarkup } from "react-dom/server"
import { expect, test, vi } from "vitest"

import { getText, type Language } from "@workspace/shared/i18n"
import type { Me } from "@workspace/shared/types"
import { Dialog } from "@workspace/ui/components/dialog"
import {
  getChanges,
  getErrors,
  toDraft,
  type SettingsDraft,
  type SettingsErrors,
} from "@/components/settings-draft"
import { SettingsForm } from "@/components/settings-form"
import {
  SettingsLanguageTab,
  SettingsNotificationTab,
  SettingsPrivacyTab,
} from "@/components/settings-preference-tabs"
import { SettingsProfileTab } from "@/components/settings-profile-tab"
import { TextProvider } from "@/components/text-provider"

vi.mock("next/navigation", () => ({ useRouter: () => ({}) }))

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
    // Save is off until something changes.
    expect(html).toMatch(
      new RegExp(`<button[^>]*disabled=""[^>]*>${text.save}</button>`)
    )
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
          onChange={() => {}}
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
