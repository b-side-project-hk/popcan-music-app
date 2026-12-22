"use client"

import { Button } from "@workspace/ui/components/button"
import { useText } from "@/components/text-provider"

export default function Error({ retry }: { retry: () => void }) {
  const text = useText().error

  return (
    <main className="flex min-w-0 flex-1 flex-col items-center justify-center gap-3 px-5 py-16 text-center">
      <h1 className="text-xl font-bold">{text.title}</h1>
      <p className="text-sm text-muted-foreground">{text.message}</p>
      <Button onClick={() => retry()}>{text.retry}</Button>
    </main>
  )
}
