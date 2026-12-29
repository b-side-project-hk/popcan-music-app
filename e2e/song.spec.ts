import { expect, test } from "@playwright/test"
import { createRequire } from "node:module"

const sharedRequire = createRequire(
  `${process.cwd()}/packages/shared/package.json`
)
const { Client } = sharedRequire("pg")

test.beforeEach(async () => {
  const client = new Client({ connectionString: process.env.E2E_DATABASE_URL })
  await client.connect()
  try {
    await client.query("truncate public.rate_limits")
  } finally {
    await client.end()
  }
})

test("a signed-out user is prompted to sign in before liking a song", async ({
  page,
}) => {
  await page.goto("/song/1")
  await expect(
    page.getByRole("heading", { name: "Browser Test Song" })
  ).toBeVisible()
  await page.getByRole("button", { name: "Like", exact: true }).click()
  await expect(page.getByRole("dialog")).toContainText("Sign in to continue")
})

test("the chosen language stays after a reload", async ({ page }) => {
  await page.goto("/sign-in")
  const chinese = page.getByRole("button", { name: "繁體中文" })
  await expect(async () => {
    await chinese.click()
    await expect(chinese).toHaveAttribute("aria-pressed", "true", {
      timeout: 2_000,
    })
  }).toPass({ timeout: 15_000 })
  await page.reload()
  await expect(chinese).toHaveAttribute("aria-pressed", "true")
})

test("the like and listened buttons show their label on hover", async ({
  page,
}) => {
  await page.goto("/song/1")
  const label = page.locator("[data-slot=tooltip-content]")
  for (const name of ["Like", "Mark as listened"]) {
    // A hover before the page is ready does nothing, so try again.
    await expect(async () => {
      await page.mouse.move(0, 0)
      await expect(label).toHaveCount(0, { timeout: 2_000 })
      await page.getByRole("button", { name, exact: true }).hover()
      await expect(label).toHaveText(name, { timeout: 2_000 })
    }).toPass({ timeout: 15_000 })
  }
})
