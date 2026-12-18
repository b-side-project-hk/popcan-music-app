import Image from "next/image"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"

export default function SignInPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-[radial-gradient(90%_55%_at_50%_100%,color-mix(in_srgb,var(--am-red)_32%,transparent),color-mix(in_srgb,var(--am-red)_8%,transparent)_60%,transparent)] px-6 py-12">
      <div className="flex items-center text-[36px] leading-none font-semibold tracking-[-0.02em] text-am-label">
        <Image src="/logo.svg" alt="" width={60} height={60} className="-mr-1.5" />
        PopCan
      </div>

      <h1 className="mt-7 text-center text-xl tracking-[-0.01em] text-muted-foreground">
        Sign In or Create Your Account
      </h1>

      <div className="mt-12 flex w-full max-w-sm flex-col gap-3">
        <Input
          type="email"
          aria-label="Email"
          placeholder="email"
          autoComplete="email"
          className="h-10 rounded-2xl px-4 shadow-sm"
        />
        <Button variant="secondary" className="h-10 rounded-full bg-foreground/10 hover:bg-foreground/15">
          Continue with Email
        </Button>

        <div className="my-3 flex items-center gap-6 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
          or
        </div>

        <Button className="h-10 rounded-full">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
          </svg>
          Continue with Google
        </Button>
      </div>
    </main>
  )
}
