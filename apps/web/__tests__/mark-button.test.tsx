import { renderToStaticMarkup } from "react-dom/server"
import { expect, test, vi } from "vitest"

import { getText } from "@workspace/shared/i18n"
import { FavoriteButton } from "@/components/favorite-button"
import { ListenedButton } from "@/components/listened-button"
import { TextProvider } from "@/components/text-provider"
import { saveLatest } from "@/lib/save-latest"

vi.mock("next/navigation", () => ({ useRouter: () => ({}) }))

function newState() {
  return { saved: false, wanted: false, saving: false }
}

test("buttons show the saved state in both languages", () => {
  const html = renderToStaticMarkup(
    <TextProvider text={getText("zh-Hant")}>
      <FavoriteButton target={{ songId: 1 }} isLiked />
      <ListenedButton target={{ songId: 1 }} isListened={false} />
    </TextProvider>
  )

  expect(html).toContain('aria-label="取消喜歡" aria-pressed="true"')
  expect(html).toContain('aria-label="標記為已聽" aria-pressed="false"')
})

test("fast clicks send one request at a time and end as last clicked", async () => {
  const state = newState()
  const sent: boolean[] = []
  let finishFirst = () => {}
  const firstDone = new Promise<void>((resolve) => (finishFirst = resolve))
  async function send(on: boolean) {
    sent.push(on)
    if (sent.length === 1) await firstDone
    return true
  }

  // Three clicks: on, off, on. Then a fourth one: off.
  state.wanted = true
  const saving = saveLatest(state, send)
  for (const wanted of [false, true, false]) {
    state.wanted = wanted
    await saveLatest(state, send)
  }
  expect(sent).toEqual([true])
  finishFirst()

  expect(await saving).toBe(true)
  expect(sent).toEqual([true, false])
  expect(state).toEqual({ saved: false, wanted: false, saving: false })
})

test("a failed save goes back to the saved state", async () => {
  for (const send of [
    async () => false,
    async () => Promise.reject(new Error("offline")),
  ]) {
    const state = { ...newState(), wanted: true }

    expect(await saveLatest(state, send)).toBe(false)
    expect(state).toEqual(newState())
  }
})
