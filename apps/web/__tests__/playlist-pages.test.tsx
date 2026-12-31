import { renderToStaticMarkup } from "react-dom/server"
import { beforeEach, expect, test, vi } from "vitest"

import { getPlaylist } from "@workspace/shared/db/playlist-list"
import { getText, type Language } from "@workspace/shared/i18n"
import type { ListedPlaylist, PlaylistDetail } from "@workspace/shared/types"
import PlaylistPage from "@/app/(main)/playlists/[id]/page"
import { PlaylistsGrid } from "@/app/(main)/playlists/playlists-grid"
import { PlaylistActions } from "@/components/playlist-actions"
import { PlaylistDetailsBody } from "@/components/playlist-details-body"
import { TextProvider } from "@/components/text-provider"
import { getRequestLanguage } from "@/lib/language"
import { getSessionUser } from "@/lib/session"

vi.mock("next/navigation", () => ({
  useRouter: () => ({}),
  notFound: () => {
    throw new Error("not found")
  },
}))
vi.mock("@workspace/shared/db/client", () => ({ getDb: () => ({}) }))
vi.mock("@workspace/shared/db/playlist-list", () => ({ getPlaylist: vi.fn() }))
vi.mock("@/lib/session", () => ({ getSessionUser: vi.fn() }))
vi.mock("@/lib/language", () => ({ getRequestLanguage: vi.fn() }))

const ID = "7f8e0c1a-1b2c-4d5e-8f90-123456789abc"

function song(id: number) {
  return { id, title: `Song ${id}`, artist: "Amy", imageUrl: null }
}

const PLAYLIST: PlaylistDetail = {
  id: ID,
  name: "Sky mix",
  description: "For rainy days",
  visibility: "public",
  user: { id: "u2", name: "Ben Lee" },
  songCount: 1,
  isSaved: false,
  songs: [{ ...song(101), isLiked: true }],
}

beforeEach(() => {
  vi.mocked(getPlaylist).mockResolvedValue(PLAYLIST)
  vi.mocked(getSessionUser).mockResolvedValue(null)
  vi.mocked(getRequestLanguage).mockResolvedValue("en")
})

async function renderPage(language: Language = "en", id = ID) {
  vi.mocked(getRequestLanguage).mockResolvedValue(language)
  const page = await PlaylistPage({ params: Promise.resolve({ id }) })
  return renderToStaticMarkup(
    <TextProvider text={getText(language)}>{page}</TextProvider>
  )
}

function renderGrid(language: Language, playlists: ListedPlaylist[]) {
  return renderToStaticMarkup(
    <TextProvider text={getText(language)}>
      <PlaylistsGrid firstPlaylists={playlists} firstHasMore={false} />
    </TextProvider>
  )
}

test("the page shows the playlist with links to the creator and songs", async () => {
  const html = await renderPage()

  expect(html).toContain("Sky mix")
  expect(html).toContain("For rainy days")
  expect(html).toContain('href="/user/u2"')
  expect(html).toContain("1 song")
  expect(html).not.toContain("1 songs")
  expect(html).toContain('href="/song/101"')
  expect(html).toContain('aria-label="Unlike" aria-pressed="true"')
})

test("play has no menu", async () => {
  const play = (await renderPage())
    .split("<button")
    .find((button) => button.includes(">Play</button>"))

  expect(play).toBeDefined()
  expect(play).not.toContain("aria-haspopup")
})

test("only other people see the save button", async () => {
  expect(await renderPage()).toContain(">Save</button>")

  vi.mocked(getSessionUser).mockResolvedValue({ id: "u2" } as never)
  expect(await renderPage()).not.toContain(">Save</button>")
})

test("a playlist without songs shows a message in both languages", async () => {
  vi.mocked(getPlaylist).mockResolvedValue({
    ...PLAYLIST,
    songCount: 0,
    songs: [],
  })

  for (const language of ["en", "zh-Hant"] as const) {
    const html = await renderPage(language)
    expect(html).toContain(getText(language).playlists.noSongs)
  }
})

test("a playlist the user may not see is not found", async () => {
  vi.mocked(getPlaylist).mockResolvedValue(null)
  await expect(renderPage()).rejects.toThrow("not found")
  await expect(renderPage("en", "nope")).rejects.toThrow("not found")
})

test("a card shows 3 songs, an arrow for more and the song count", () => {
  const html = renderGrid("en", [
    {
      ...PLAYLIST,
      songCount: 4,
      songs: [1, 2, 3, 4].map(song),
    },
  ])

  expect(html).toContain("All Playlists")
  expect(html).toContain("4 songs")
  expect(html).toContain("Song 3")
  expect(html).not.toContain("Song 4")
  expect(html).toContain('aria-label="Show more songs in Sky mix"')
  expect(html).toContain('aria-label="Save Sky mix"')
  expect(html).toContain(`href="/playlists/${ID}"`)
  expect(html).toContain('href="/song/1"')
  expect(html).not.toContain("More options for")
})

test("no playlists shows a message in both languages", () => {
  for (const language of ["en", "zh-Hant"] as const) {
    expect(renderGrid(language, [])).toContain(
      getText(language).playlists.empty
    )
  }
})

test("only the owner can edit the playlist and move songs", () => {
  for (const language of ["en", "zh-Hant"] as const) {
    const text = getText(language)
    for (const canEdit of [true, false]) {
      const html = renderToStaticMarkup(
        <TextProvider text={text}>
          <PlaylistDetailsBody
            playlist={PLAYLIST}
            canEdit={canEdit}
            pendingWritesRef={{ current: Promise.resolve() }}
            deleted={{ current: false }}
            onChange={() => {}}
          />
        </TextProvider>
      )

      expect(html).toContain(text.playlists.description)
      expect(html).toContain(PLAYLIST.songs[0]!.title)
      expect(html).toContain('href="/song/101"')
      expect(html.includes(text.playlists.addSongs)).toBe(canEdit)
      expect(html.includes(text.writeReview.chooseVisibility)).toBe(canEdit)
      expect(html.includes('draggable="true"')).toBe(canEdit)
      const moveUp = text.playlists.moveSongUp.replace(
        "{title}",
        PLAYLIST.songs[0]!.title
      )
      expect(html.includes(`aria-label="${moveUp}"`)).toBe(canEdit)
      const moreOptions = text.playlists.moreOptions.replace(
        "{title}",
        PLAYLIST.songs[0]!.title
      )
      expect(html.includes(`aria-label="${moreOptions}"`)).toBe(canEdit)
    }
  }
})

test("the details button says edit only on the user's own playlists", () => {
  for (const language of ["en", "zh-Hant"] as const) {
    const text = getText(language)
    for (const canEdit of [true, false]) {
      const html = renderToStaticMarkup(
        <TextProvider text={text}>
          <PlaylistActions
            playlistId={ID}
            title={PLAYLIST.name}
            isSaved={false}
            imageUrl={null}
            canEdit={canEdit}
          />
        </TextProvider>
      )

      expect(html.includes(`>${text.playlists.edit}</button>`)).toBe(canEdit)
      expect(html.includes(`>${text.playlists.viewDetails}</button>`)).toBe(
        !canEdit
      )
    }
  }
})
