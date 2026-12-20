import Form from "next/form"

import { Button } from "@workspace/ui/components/button"

import { Logo } from "../../logo"

export default function TermsPage() {
  return (
    <>
      <Logo />
      <Form
        action="/sign-in/name"
        className="mt-12 flex w-full max-w-sm flex-col"
      >
        <h1 className="text-2xl font-semibold tracking-[-0.01em] text-am-label">
          Terms of Service
        </h1>
        <p className="mt-2 text-muted-foreground">
          To get started, please review and agree to our Terms of Service and
          Privacy Policy.
        </p>

        <label className="mt-6 flex items-start gap-3 text-muted-foreground">
          <input
            type="checkbox"
            required
            className="mt-1 size-4 shrink-0 accent-am-red"
          />
          <span>
            I agree to the{" "}
            <a
              href="#"
              className="text-foreground underline underline-offset-2"
            >
              Terms of Service
            </a>{" "}
            and consent to the use of my data as described in the{" "}
            <a
              href="#"
              className="text-foreground underline underline-offset-2"
            >
              Privacy Policy
            </a>
            .
          </span>
        </label>

        <Button type="submit" className="mt-6 h-10 rounded-full">
          Accept and Continue
        </Button>
      </Form>
    </>
  )
}
