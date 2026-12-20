"use client"

import { useContext, useRef, useState } from "react"
import { X } from "lucide-react"

import { SUGGESTED_GENRES } from "@workspace/shared/mock-data"
import {
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxPositioner,
  ComboboxPortal,
} from "@workspace/ui/components/combobox-popup"
import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxInput,
  ComboboxInputGroup,
} from "@workspace/ui/components/combobox"
import { InterestsContext } from "@/components/interests-provider"

function SettingsInterestsField() {
  const [selectedGenres, setSelectedGenres] = useContext(InterestsContext)
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const highlightedGenre = useRef<string | undefined>(undefined)

  const typed = query.trim()
  const typedGenre =
    [...SUGGESTED_GENRES, ...selectedGenres].find(
      (genre) => genre.toLowerCase() === typed.toLowerCase()
    ) ?? typed
  const genres =
    typedGenre && !SUGGESTED_GENRES.includes(typedGenre)
      ? [...SUGGESTED_GENRES, typedGenre]
      : SUGGESTED_GENRES

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Enter" || highlightedGenre.current || !typedGenre) return
    setSelectedGenres((prev) =>
      prev.includes(typedGenre) ? prev : [...prev, typedGenre]
    )
    setQuery("")
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[14px] font-medium text-am-label">Interests</span>

      <Combobox
        items={genres}
        multiple
        value={selectedGenres}
        onValueChange={(value) => {
          setSelectedGenres(value)
          setOpen(false)
        }}
        inputValue={query}
        onInputValueChange={setQuery}
        open={open}
        onOpenChange={setOpen}
        onItemHighlighted={(item) => {
          highlightedGenre.current = item
        }}
      >
        <ComboboxInputGroup className="min-h-11 rounded-lg border-none bg-am-fill px-3 focus-within:border-none focus-within:ring-0">
          <ComboboxInput
            onKeyDown={handleInputKeyDown}
            placeholder="Search or add an interest"
            aria-label="Interests"
            className="text-[14px] text-am-label placeholder:text-am-secondary-label"
          />
        </ComboboxInputGroup>

        <ComboboxChips
          className="flex min-h-14 flex-wrap content-start items-center gap-1.5"
          aria-label={
            selectedGenres.length > 0 ? "Selected interests" : undefined
          }
        >
          {selectedGenres.map((genre) => (
            <ComboboxChip
              key={genre}
              aria-label={genre}
              aria-description="Press Backspace or Delete to remove"
              className="gap-1 rounded-full bg-black/[0.055] px-3 py-1 text-[13px] font-medium text-am-red"
            >
              {genre}
              <ComboboxChipRemove
                aria-label={`Remove ${genre}`}
                className="text-am-red"
              >
                <X className="size-3.5" strokeWidth={2.4} />
              </ComboboxChipRemove>
            </ComboboxChip>
          ))}
        </ComboboxChips>

        <ComboboxPortal>
          <ComboboxPositioner>
            <ComboboxPopup>
              <ComboboxList className="flex flex-wrap gap-2 px-2 pt-1 pb-2">
                {(genre: string) => (
                  <ComboboxItem key={genre} value={genre}>
                    {genre}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxPopup>
          </ComboboxPositioner>
        </ComboboxPortal>
      </Combobox>
    </div>
  )
}

export { SettingsInterestsField }
