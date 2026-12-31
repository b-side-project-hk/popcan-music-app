"use client"

import { useLayoutEffect, useRef, useState } from "react"

import { CarouselNavButton } from "@/components/carousel-nav-button"
import { useText } from "@/components/text-provider"

function CarouselRow({
  children,
  onOverflowChange,
}: {
  children: React.ReactNode
  onOverflowChange?: (overflows: boolean) => void
}) {
  const text = useText().home
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const updateScrollState = () => {
      setCanScrollLeft(el.scrollLeft > 1)
      setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
      onOverflowChange?.(el.clientWidth < el.scrollWidth - 1)
    }

    updateScrollState()
    el.addEventListener("scroll", updateScrollState, { passive: true })
    const observer = new ResizeObserver(updateScrollState)
    observer.observe(el)

    return () => {
      el.removeEventListener("scroll", updateScrollState)
      observer.disconnect()
    }
  }, [onOverflowChange])

  function scroll(direction: 1 | -1) {
    const el = scrollRef.current
    if (!el) return
    el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: "smooth" })
  }

  return (
    // centerY 80 centers the buttons on the size-40 artwork/avatar, not the caption text below it.
    <div className="relative">
      <div
        ref={scrollRef}
        className="no-scrollbar flex gap-5 overflow-x-auto scroll-smooth"
      >
        {children}
      </div>

      {canScrollLeft ? (
        <CarouselNavButton
          direction="left"
          ariaLabel={text.scrollLeft}
          onClick={() => scroll(-1)}
          centerY={80}
        />
      ) : null}

      {canScrollRight ? (
        <CarouselNavButton
          direction="right"
          ariaLabel={text.scrollRight}
          onClick={() => scroll(1)}
          centerY={80}
        />
      ) : null}
    </div>
  )
}

export { CarouselRow }
