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

test("All shows every song of a role in a popup", async ({ page }) => {
  const client = new Client({ connectionString: process.env.E2E_DATABASE_URL })
  await client.connect()
  try {
    await client.query(
      "insert into curated.artists (id, name) values (1, 'Busy Writer')"
    )
    await client.query(
      "insert into curated.roles (role_name) values ('singer'), ('lyricist') on conflict do nothing"
    )
    await client.query(
      "insert into curated.songs (id, song_name, release_date) select n, 'Written Song ' || n, '2024-01-01' from generate_series(101, 120) n"
    )
    // 20 songs as lyricist do not fit in one row, but 1 song as singer does.
    await client.query(
      "insert into curated.songs_artists_roles (song_id, artist_id, role_id) select s.id, 1, r.id from curated.songs s join curated.roles r on r.role_name = 'lyricist' or (r.role_name = 'singer' and s.id = 101) where s.id between 101 and 120"
    )
  } finally {
    await client.end()
  }

  await page.goto("/artist/1")
  const lyricist = page.getByRole("region", { name: "Lyricist" })
  await expect(
    page.getByRole("region", { name: "Vocal" }).getByRole("button")
  ).toHaveCount(0)

  await lyricist.getByRole("button", { name: "All", exact: true }).click()
  const popup = page.getByRole("dialog", { name: "Lyricist" })
  await expect(popup.getByRole("link")).toHaveCount(20)
  await expect(page.locator("[data-slot=dialog-backdrop]")).toBeVisible()
  await popup.getByRole("button", { name: "Close" }).click()
  await expect(popup).toBeHidden()

  await lyricist.getByRole("button", { name: "All", exact: true }).click()
  await popup.getByRole("link", { name: "Written Song 101" }).click()
  await expect(page).toHaveURL("/song/101")
  await expect(popup).toBeHidden()
})
