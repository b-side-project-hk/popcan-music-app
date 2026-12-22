import type { MarkTarget } from "@workspace/shared/schemas/marks"
import type { MyDraft, MyReview, Visibility } from "@workspace/shared/types"

// What the write review panel holds. A rating of 0 means not rated yet.
export type ReviewForm = {
  rating: number
  text: string
  visibility: Visibility
}

// The form of a draft or a review, or an empty one.
export function toForm(source: MyDraft | MyReview | null): ReviewForm {
  return {
    rating: source?.rating ?? 0,
    text: source?.text ?? "",
    visibility: source?.visibility ?? "public",
  }
}

// The HTTP status of a failed save. 0 means there was no answer.
type Failed = { status: number }

async function send(url: string, method: string, body?: object) {
  return fetch(url, { method, body: body && JSON.stringify(body) }).catch(
    () => null
  )
}

export async function saveDraft(
  target: MarkTarget,
  form: ReviewForm
): Promise<MyDraft | Failed> {
  const content = {
    rating: form.rating || null,
    text: form.text.trim() || null,
    visibility: form.visibility,
  }
  const response = await send("/api/me/drafts", "PUT", {
    ...target,
    ...content,
  })
  if (!response?.ok) return { status: response?.status ?? 0 }
  const { id }: { id: string } = await response.json()
  return { id, ...content }
}

// Changes the published review when there is one. The draft is deleted too.
export async function publishReview(
  target: MarkTarget,
  form: ReviewForm,
  reviewId?: string,
  draftId?: string
): Promise<MyReview | Failed> {
  const content = { ...form, text: form.text.trim() }
  const response = reviewId
    ? await send(`/api/reviews/${reviewId}`, "PATCH", content)
    : await send("/api/reviews", "POST", { ...target, ...content })
  if (!response?.ok) return { status: response?.status ?? 0 }
  const { id }: { id: string } = await response.json()

  // POST deletes the draft itself, but PATCH does not.
  if (reviewId && draftId) {
    const deleted = await send(`/api/me/drafts/${draftId}`, "DELETE")
    // 404 means it is already gone.
    if (!deleted?.ok && deleted?.status !== 404) {
      return { status: deleted?.status ?? 0 }
    }
  }
  return { id, ...content }
}
