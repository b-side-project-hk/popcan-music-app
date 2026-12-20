"use client"

import Link from "next/link"

import { buttonVariants } from "@workspace/ui/components/button"
import { useText } from "@/components/text-provider"

export default function NotFound() {
  const text = useText().notFound

  return (
    <main className="flex min-w-0 flex-1 flex-col items-center justify-center gap-3 px-5 py-16 text-center">
      <h1 className="text-xl font-bold">{text.title}</h1>
      <p className="text-sm text-muted-foreground">{text.message}</p>
      <Link href="/" className={buttonVariants()}>
        {text.home}
      </Link>
    </main>
  )
}
