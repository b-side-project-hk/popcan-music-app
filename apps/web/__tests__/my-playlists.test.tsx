import { renderToStaticMarkup } from "react-dom/server"
import { beforeEach, expect, test, vi } from "vitest"

import { getMyPlaylists } from "@workspace/shared/db/playlist-list"
import { getText, type Language } from "@workspace/shared/i18n"
import type { MyPlaylist } from "@workspace/shared/types"
import { MyPlaylistList } from "@/app/profile/playlists/my-playlist-list"
import ProfilePlaylistsPage from "@/app/profile/playlists/page"
import { TextProvider } from "@/components/text-provider"
import { getSessionUser } from "@/lib/session"

vi.mock("next/navigation", () => ({ useRouter: () => ({}) }))
vi.mock("@workspace/shared/db/client", () => ({ getDb: () => ({}) }))
vi.mock("@workspace/shared/db/playlist-list", () => ({
  getMyPlaylists: vi.fn(),
}))
vi.mock("@/lib/session", () => ({ getSessionUser: vi.fn() }))

const PLAYLIST: MyPlaylist = {
  id: "p1",
  name: "Sky mix",
  user: { id: "u1", name: "Amy" },
  songCount: 0,
  hasSongs: false,
  songs: [],
}

beforeEach(() => {
  vi.mocked(getSessionUser).mockResolvedValue({ id: "u1" } as never)
  vi.mocked(getMyPlaylists).mockImplementation(async (_db, _userId, query) => [
    { ...PLAYLIST, name: `${query.type} mix` },
  ])
})

function render(language: Language, node: React.ReactNode) {
  return renderToStaticMarkup(
    <TextProvider text={getText(language)}>{node}</TextProvider>
  )
}

function renderList(
  type: "created" | "saved",
  first: MyPlaylist[],
  language: Language = "en"
) {
  return render(
    language,
    <MyPlaylistList type={type} first={first} viewMode="card" />
  )
}

test("the page shows Created first, with tabs in both languages", async () => {
  for (const language of ["en", "zh-Hant"] as const) {
    const { tabs } = getText(language).playlists
    const html = render(language, await ProfilePlaylistsPage())

    expect(html.indexOf(tabs.created)).toBeLessThan(html.indexOf(tabs.saved))
    expect(html).toContain("created mix")
    expect(html).not.toContain("saved mix")
  }
  expect(getMyPlaylists).toHaveBeenCalledWith({}, "u1", {
    type: "saved",
    sort: "popularity",
  })
})

test("only the Saved tab can unsave", () => {
  const saved = renderList("saved", [PLAYLIST])
  expect(saved).toContain('aria-label="Remove Sky mix from saved"')
  expect(saved).not.toContain("Add songs to")

  const created = renderList("created", [PLAYLIST])
  expect(created).toContain('aria-label="Add songs to Sky mix"')
  expect(created).not.toContain("Remove Sky mix from saved")
})

test("each tab has its own empty message in both languages", () => {
  for (const language of ["en", "zh-Hant"] as const) {
    const text = getText(language).playlists
    const created = renderToStaticMarkup(
      <TextProvider text={getText(language)}>
        <MyPlaylistList type="created" first={[]} viewMode="list" />
      </TextProvider>
    )

    expect(created).toContain(text.noCreated.replace("'", "&#x27;"))
    expect(renderList("saved", [], language)).toContain(
      text.noSaved.replace("'", "&#x27;")
    )
  }
})
