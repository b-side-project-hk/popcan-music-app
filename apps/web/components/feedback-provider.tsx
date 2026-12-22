"use client"

import { createContext, useContext, useEffect, useRef, useState } from "react"
import Link from "next/link"

import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { useText } from "@/components/text-provider"

const TOAST_MS = 2000

type Feedback = {
  showToast: (message: string) => void
  openSignInPopup: () => void
}

const FeedbackContext = createContext<Feedback>({
  showToast: () => {},
  openSignInPopup: () => {},
})

function useToast() {
  return useContext(FeedbackContext).showToast
}

function useSignInPopup() {
  return useContext(FeedbackContext).openSignInPopup
}

// One toast and one sign-in popup for the whole app.
function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const text = useText().signInPopup
  const [toast, setToast] = useState("")
  const [popupOpen, setPopupOpen] = useState(false)
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timeout.current), [])

  function showToast(message: string) {
    clearTimeout(timeout.current)
    setToast(message)
    timeout.current = setTimeout(() => setToast(""), TOAST_MS)
  }

  return (
    <FeedbackContext.Provider
      value={{ showToast, openSignInPopup: () => setPopupOpen(true) }}
    >
      {children}
      <Dialog open={popupOpen} onOpenChange={setPopupOpen}>
        <DialogContent className="w-[360px] max-w-[90vw] gap-4 p-6">
          <DialogTitle className="text-lg font-semibold">
            {text.title}
          </DialogTitle>
          <p className="text-sm text-am-label/70">{text.body}</p>
          <div className="flex justify-end gap-2">
            <DialogClose render={<Button variant="ghost" />}>
              {text.close}
            </DialogClose>
            <Button nativeButton={false} render={<Link href="/sign-in" />}>
              {text.button}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <div
        role="status"
        aria-live="polite"
        className={
          toast
            ? "fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-lg bg-foreground px-4 py-2.5 text-[13px] font-medium text-background shadow-lg"
            : "sr-only"
        }
      >
        {toast}
      </div>
    </FeedbackContext.Provider>
  )
}

export { FeedbackProvider, useSignInPopup, useToast }
