import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

import { Logo } from "../../logo"
import { CodeForm } from "./code-form"

export default function VerifyPage() {
  return (
    <>
      <Logo />
      <h1 className="mt-7 max-w-xs text-center text-xl tracking-[-0.01em] text-balance text-muted-foreground">
        Enter the 6-digit code we sent to your email address
      </h1>

      <div className="mt-12 flex w-full max-w-sm flex-col gap-3">
        <CodeForm />
        <Link
          href="/sign-in"
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "self-start text-muted-foreground"
          )}
        >
          <ArrowLeft />
          Back
        </Link>
      </div>
    </>
  )
}
