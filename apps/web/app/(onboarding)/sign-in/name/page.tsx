import Form from "next/form"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"

export default function NamePage() {
  return (
    <>
      <h1 className="text-center text-2xl font-semibold tracking-[-0.01em] text-am-label">
        Enter your name
      </h1>
      <p className="mt-3 max-w-sm text-center text-balance text-muted-foreground">
        Nice to meet you! Tell us your name so friends know it&apos;s you when you share songs, playlists and
        reviews.
      </p>

      <Form action="/" className="mt-10 flex w-full max-w-sm flex-col gap-4">
        <Input
          required
          aria-label="First name"
          placeholder="First name"
          autoComplete="given-name"
          className="h-10 rounded-2xl px-4 shadow-sm"
        />
        <Input
          required
          aria-label="Last name"
          placeholder="Last name"
          autoComplete="family-name"
          className="h-10 rounded-2xl px-4 shadow-sm"
        />
        <Button type="submit" className="mt-4 h-10 rounded-full">
          Continue
        </Button>
      </Form>
    </>
  )
}
