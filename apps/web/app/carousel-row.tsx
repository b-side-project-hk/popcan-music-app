"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"

import { Button } from "@workspace/ui/components/button"

function CarouselRow({ children }: { children: React.ReactNode }) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el) return

    function updateScrollState() {
      setCanScrollLeft(el.scrollLeft > 1)
      setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
    }

    updateScrollState()
    el.addEventListener("scroll", updateScrollState, { passive: true })
    const observer = new ResizeObserver(updateScrollState)
    observer.observe(el)

    return () => {
      el.removeEventListener("scroll", updateScrollState)
      observer.disconnect()
    }
  }, [])

  function scroll(direction: 1 | -1) {
    const el = scrollRef.current
    if (!el) return
    el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: "smooth" })
  }

  return (
    // top-20 centers the buttons on the size-40 artwork/avatar, not the caption text below it.
    <div className="relative">
      <div ref={scrollRef} className="no-scrollbar flex scroll-smooth gap-5 overflow-x-auto">
        {children}
      </div>

      {canScrollLeft ? (
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Scroll left"
          onClick={() => scroll(-1)}
          className="absolute top-20 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full border-black/[0.07] bg-white shadow-[0_6px_20px_rgba(0,0,0,0.16)] ring-1 ring-black/[0.06] hover:bg-white"
        >
          <ArrowLeft />
        </Button>
      ) : null}

      {canScrollRight ? (
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Scroll right"
          onClick={() => scroll(1)}
          className="absolute top-20 right-0 translate-x-1/2 -translate-y-1/2 rounded-full border-black/[0.07] bg-white shadow-[0_6px_20px_rgba(0,0,0,0.16)] ring-1 ring-black/[0.06] hover:bg-white"
        >
          <ArrowRight />
        </Button>
      ) : null}
    </div>
  )
}

export { CarouselRow }
