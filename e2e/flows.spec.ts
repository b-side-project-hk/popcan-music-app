import { expect, test, type Page } from "@playwright/test"
import { createRequire } from "node:module"
import { readFile } from "node:fs/promises"

const sharedRequire = createRequire(
  `${process.cwd()}/packages/shared/package.json`
)
const { Client } = sharedRequire("pg")
const PASSWORD = "Browser test password 42!"
const BOB = "00000000-0000-4000-8000-000000000002"

test.beforeEach(async () => {
  const client = new Client({ connectionString: process.env.E2E_DATABASE_URL })
  await client.connect()
  try {
    await client.query("truncate public.rate_limits")
  } finally {
    await client.end()
  }
})

async function signIn(page: Page, email = "alice@example.com") {
  await page.goto("/sign-in")
  await page.getByLabel("Email", { exact: true }).fill(email)
  await page.getByRole("button", { name: "Continue with Email" }).click()
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD)
  await page.getByRole("button", { name: "Sign In", exact: true }).click()
  await expect(
    page.getByRole("button", { name: "Account", exact: true })
  ).toBeVisible()
}

async function publishReview(page: Page, text: string) {
  await page.goto("/song/1")
  await page.getByRole("radio", { name: "Rate 4 stars" }).click()
  await page.getByLabel("Review", { exact: true }).fill(text)
  await page.getByRole("button", { name: "Publish", exact: true }).click()
  // The closing drawer still holds the same text.
  await expect(page.getByRole("dialog")).toBeHidden()
  await expect(page.getByText(text, { exact: true })).toBeVisible()
}

test("a new user signs up with an email code, password, terms and name", async ({
  page,
}) => {
  await page.goto("/sign-in")
  await page.getByLabel("Email", { exact: true }).fill("new-user@example.com")
  await page.getByRole("button", { name: "Continue with Email" }).click()
  await expect(page.getByLabel("6-digit code")).toBeVisible()
  let code = ""
  await expect
    .poll(async () => {
      const log = await readFile("e2e/.server.log", "utf8")
      code =
        log.match(/To: new-user@example\.com[\s\S]*?Your code: (\d{6})/)?.[1] ??
        ""
      return code
    })
    .toMatch(/^\d{6}$/)
  await page.getByLabel("6-digit code").fill(code)
  await page.getByRole("button", { name: "Confirm", exact: true }).click()
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD)
  await page.getByRole("button", { name: "Create password" }).click()
  await page.getByRole("checkbox").check()
  await page.getByRole("button", { name: "Accept and Continue" }).click()
  await page.getByLabel("Name", { exact: true }).fill("New Member")
  await page.getByRole("button", { name: "Continue", exact: true }).click()
  await expect(
    page.getByRole("button", { name: "Account", exact: true })
  ).toBeVisible()
})

test("an existing user signs in and signs out", async ({ page }) => {
  await signIn(page)
  await page.getByRole("button", { name: "Account", exact: true }).click()
  await page.getByRole("menuitem", { name: "Sign out" }).click()
  await expect(
    page.getByRole("button", { name: "Sign in", exact: true })
  ).toBeVisible()
})

test("search for a song, like it and find it in Liked Songs", async ({
  page,
}) => {
  await signIn(page)
  await page
    .getByPlaceholder("Search", { exact: true })
    .fill("Browser Test Song")
  await page.getByPlaceholder("Search", { exact: true }).press("Enter")
  await page
    .getByRole("link", { name: /Browser Test Song/ })
    .first()
    .click()
  await page.getByRole("button", { name: "Like", exact: true }).click()
  await expect(
    page.getByRole("button", { name: "Unlike", exact: true })
  ).toBeVisible()
  await page.goto("/profile/liked-songs")
  await expect(page.getByText("Browser Test Song").first()).toBeVisible()
})

test("publish, edit and delete a review", async ({ page }) => {
  await signIn(page)
  await publishReview(page, "A browser test review")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await page.reload()
  await page.getByRole("radio", { name: "Rate 5 stars" }).click()
  await page
    .getByLabel("Review", { exact: true })
    .fill("An edited browser review")
  await page.getByRole("button", { name: "Publish", exact: true }).click()
  await expect(page.getByText("An edited browser review")).toBeVisible()
  await page.getByRole("button", { name: "Delete review" }).first().click()
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Delete review" })
    .click()
  await expect(page.getByText("An edited browser review")).toHaveCount(0)
})

test("follow a member and see their new review in social", async ({
  browser,
}) => {
  const alice = await browser.newPage()
  const bob = await browser.newPage()
  await signIn(alice)
  await alice.goto(`/user/${BOB}`)
  await alice.getByRole("button", { name: "Follow", exact: true }).click()
  await expect(
    alice.getByRole("button", { name: "Following", exact: true })
  ).toBeVisible()
  await signIn(bob, "bob@example.com")
  await publishReview(bob, "A new review from Bob")
  await alice.goto("/social")
  await expect(alice.getByText("A new review from Bob")).toBeVisible()
  await alice.close()
  await bob.close()
})

test("a private profile is hidden from another user", async ({ browser }) => {
  const alice = await browser.newPage()
  const bob = await browser.newPage()
  await signIn(bob, "bob@example.com")
  await bob.getByRole("button", { name: "Account", exact: true }).click()
  await bob.getByRole("menuitem", { name: "Settings" }).click()
  await bob.getByRole("button", { name: "Privacy", exact: true }).click()
  await bob.getByRole("button", { name: "Who can see my profile?" }).click()
  await bob.getByRole("menuitem", { name: "Only me" }).click()
  await expect(bob.getByText("Your changes are saved.")).toBeVisible()
  await signIn(alice)
  await alice.goto(`/user/${BOB}`)
  await expect(alice.getByText("This profile is private.")).toBeVisible()
  await expect(alice.getByText("A new review from Bob")).toHaveCount(0)
  await alice.close()
  await bob.close()
})

test("create a playlist, add songs, reorder them and delete it", async ({
  page,
}) => {
  await signIn(page)
  await page.goto("/song/1")
  await page.getByRole("button", { name: "Add to list", exact: true }).click()
  await page.getByLabel("Find a playlist").fill("Browser playlist")
  await page.getByRole("menuitem", { name: "New playlist" }).click()
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue(
    "Browser playlist"
  )
  await page.getByRole("button", { name: "Create", exact: true }).click()
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await page.goto("/song/2")
  await page.getByRole("button", { name: "Add to list", exact: true }).click()
  await page.getByRole("menuitemcheckbox", { name: "Browser playlist" }).click()
  await expect(
    page.getByRole("menuitemcheckbox", { name: "Browser playlist" })
  ).toHaveAttribute("aria-checked", "true")
  await page.goto("/profile/playlists")
  await page.getByRole("button", { name: "Edit", exact: true }).click()
  await page.getByRole("button", { name: "Move Second Test Song up" }).click()
  const dialog = page.getByRole("dialog")
  await expect(dialog.getByText("Second Test Song")).toBeVisible()
  await page.reload()
  await page.getByRole("button", { name: "Edit", exact: true }).click()
  const items = page.getByRole("dialog").locator("li")
  await expect(
    items.filter({ hasText: /Second Test Song|Browser Test Song/ }).first()
  ).toContainText("Second Test Song")

  // The name saves on leaving the field, the choice on picking it.
  await dialog.getByLabel("Name", { exact: true }).fill("Renamed playlist")
  await dialog.getByRole("button", { name: "Choose visibility" }).click()
  await page.getByRole("menuitem", { name: "Only me" }).click()
  await expect(
    dialog.getByRole("heading", { name: "Renamed playlist" })
  ).toBeVisible()
  // Escape closes the panel without leaving the field first.
  await dialog.getByLabel("Name", { exact: true }).fill("Final playlist")
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(page.getByText("Final playlist")).toBeVisible()
  await page.reload()
  await page.getByRole("button", { name: "Edit", exact: true }).click()
  await expect(dialog.getByLabel("Name", { exact: true })).toHaveValue(
    "Final playlist"
  )
  await expect(
    dialog.getByRole("button", { name: "Choose visibility" })
  ).toContainText("Only me")

  page.once("dialog", (confirmation) => confirmation.accept())
  await page.getByRole("button", { name: "Delete playlist" }).click()
  await expect(page.getByText("Final playlist")).toHaveCount(0)
})

async function openSettings(page: Page) {
  await page.getByRole("button", { name: "Account", exact: true }).click()
  await page.getByRole("menuitem", { name: "Settings" }).click()
  const settings = page.getByRole("dialog", { name: "Settings", exact: true })
  await expect(settings.getByLabel("Name", { exact: true })).toBeVisible()
  return settings
}

test("settings save by themselves", async ({ page }) => {
  await signIn(page)
  let settings = await openSettings(page)
  await expect(page.locator("[data-slot=dialog-backdrop]")).toBeVisible()
  await expect(settings.getByRole("button", { name: "Save" })).toHaveCount(0)

  // Leaving the field saves it.
  await settings.getByLabel("Name", { exact: true }).fill("Alice Changed")
  await settings.getByLabel("Date of birth").focus()
  await expect(page.getByText("Your changes are saved.")).toBeVisible()

  // A wrong value shows its error, and does not stop the other fields.
  await settings.getByLabel("Name", { exact: true }).fill("")
  await settings.getByLabel("Description").fill("Saved with Escape")
  await expect(settings.getByRole("alert")).toHaveCount(1)
  await page.keyboard.press("Escape")
  await expect(settings).toHaveCount(0)

  await page.reload()
  settings = await openSettings(page)
  await expect(settings.getByLabel("Name", { exact: true })).toHaveValue(
    "Alice Changed"
  )
  await expect(settings.getByLabel("Description")).toHaveValue(
    "Saved with Escape"
  )
  await settings.getByRole("button", { name: "Close", exact: true }).click()
  await expect(settings).toHaveCount(0)
})

test("a setting that cannot be saved goes back", async ({ page }) => {
  await signIn(page)
  const settings = await openSettings(page)
  await page.route("**/api/me", (route) => route.fulfill({ status: 500 }))
  await settings.getByRole("button", { name: "Notification" }).click()
  await settings.getByRole("switch").click()
  await expect(page.getByText("Couldn't save your changes.")).toBeVisible()
  await expect(settings.getByRole("switch")).toBeChecked()
})

test("a click anywhere on a song row marks it as listened", async ({
  page,
}) => {
  await signIn(page)
  await page.goto("/profile/listened-songs")
  await page.getByRole("button", { name: "Add", exact: true }).click()
  const row = page
    .getByRole("dialog")
    .locator("li")
    .filter({ hasText: "Second Test Song" })

  const saved = page.waitForResponse("**/api/me/listens")
  await row.getByText("Second Test Song").click()
  await expect(row.locator(".animate-heart-pop")).toBeVisible()
  await expect(
    row.getByRole("button", { name: "Unmark as listened" })
  ).toBeVisible()
  expect((await saved).ok()).toBe(true)

  // A click on the icon goes to the row, so the icon has no hover effect.
  const icon = row.getByRole("button", { name: "Unmark as listened" })
  await icon.hover({ force: true })
  expect(await icon.evaluate((button) => button.matches(":hover"))).toBe(false)
  await icon.click({ force: true })
  await expect(
    row.getByRole("button", { name: "Mark as listened", exact: true })
  ).toBeVisible()
})

// Last, because it changes Bob's password.
test("change the password in its own popup", async ({ page }) => {
  const newPassword = "Another browser password 43!"
  await signIn(page, "bob@example.com")
  const settings = await openSettings(page)
  await settings.getByRole("button", { name: "Security and Sign-in" }).click()
  await settings.getByRole("button", { name: "Change password" }).click()

  const popup = page.getByRole("dialog", { name: "Change password" })
  await popup.getByLabel("Current password").fill("Not the password 41!")
  await popup.getByLabel("New password", { exact: true }).fill(newPassword)
  await popup.getByLabel("Confirm new password").fill(newPassword)
  await popup.getByRole("button", { name: "Confirm" }).click()
  await expect(popup.getByText("The current password is wrong.")).toBeVisible()

  await popup.getByLabel("Current password").fill(PASSWORD)
  await popup.getByRole("button", { name: "Confirm" }).click()
  await expect(page.getByText("Your password is changed.")).toBeVisible()
  await expect(popup).toHaveCount(0)
  await expect(settings).toBeVisible()
})
