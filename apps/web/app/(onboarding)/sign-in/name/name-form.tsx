"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { MAX_NAME_LENGTH } from "@workspace/shared/schemas/limits"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { useText } from "@/components/text-provider"

export function NameForm() {
  const router = useRouter()
  const text = useText().signIn
  const [name, setName] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const invalidName = text.nameInvalid.replace("{max}", String(MAX_NAME_LENGTH))

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed || trimmed.length > MAX_NAME_LENGTH) {
      return setError(invalidName)
    }

    setError("")
    setBusy(true)
    try {
      const response = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      })
      if (response.ok) return router.push("/")
      setError(response.status === 400 ? invalidName : text.failed)
    } catch {
      setError(text.failed)
    }
    setBusy(false)
  }

  return (
    <form
      onSubmit={submit}
      className="mt-10 flex w-full max-w-sm flex-col gap-4"
    >
      <Input
        required
        aria-label={text.name}
        placeholder={text.name}
        autoComplete="name"
        maxLength={MAX_NAME_LENGTH}
        value={name}
        onChange={(event) => setName(event.target.value)}
        className="h-10 rounded-2xl px-4 shadow-sm"
      />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy} className="mt-4 h-10 rounded-full">
        {text.continue}
      </Button>
    </form>
  )
}
