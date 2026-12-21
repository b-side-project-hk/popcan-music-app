export type ToggleState = { saved: boolean; wanted: boolean; saving: boolean }

// Sends one request at a time until the server has what the user wants, so the
// last click wins. On failure, wanted goes back to saved and it returns false.
export async function saveLatest(
  state: ToggleState,
  send: (on: boolean) => Promise<boolean>
): Promise<boolean> {
  if (state.saving) return true
  state.saving = true
  let ok = true
  while (ok && state.wanted !== state.saved) {
    const on = state.wanted
    ok = await send(on).catch(() => false)
    if (ok) state.saved = on
    else state.wanted = state.saved
  }
  state.saving = false
  return ok
}
