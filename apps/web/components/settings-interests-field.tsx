"use client"

import { useRef, useState } from "react"

import {
  MAX_INTEREST_LENGTH,
  MAX_INTERESTS,
  updateMeSchema,
} from "@workspace/shared/schemas/me"
import {
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxPositioner,
  ComboboxPortal,
} from "@workspace/ui/components/combobox-popup"
import {
  Combobox,
  ComboboxInput,
  ComboboxInputGroup,
} from "@workspace/ui/components/combobox"
import { SettingsError } from "@/components/settings-field"
import { SettingsInterestChips } from "@/components/settings-interest-chips"
import { useText } from "@/components/text-provider"

// Saved as text, so the names are the same in every language.
const SUGGESTED_GENRES = [
  "Pop",
  "Hip-Hop",
  "R&B",
  "Rock",
  "Indie",
  "Electronic",
  "Jazz",
  "Classical",
  "Country",
  "K-Pop",
]

function SettingsInterestsField({
  value: selectedGenres,
  invalid,
  onChange,
}: {
  value: string[]
  invalid?: boolean
  onChange: (interests: string[]) => void
}) {
  const text = useText().settings
  const [addError, setAddError] = useState("")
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

  // Refuses a list that breaks the limits, and says why.
  function changeGenres(next: string[]) {
    if (updateMeSchema.shape.interests.safeParse(next).success) {
      setAddError("")
      onChange(next)
    } else if (next.length > MAX_INTERESTS) {
      setAddError(text.tooManyInterests.replace("{max}", String(MAX_INTERESTS)))
    } else {
      setAddError(
        text.interestTooLong.replace("{max}", String(MAX_INTEREST_LENGTH))
      )
    }
  }

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Enter" || highlightedGenre.current || !typedGenre) return
    if (!selectedGenres.includes(typedGenre)) {
      changeGenres([...selectedGenres, typedGenre])
    }
    setQuery("")
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[14px] font-medium text-am-label">
        {text.interests}
      </span>

      <Combobox
        items={genres}
        multiple
        value={selectedGenres}
        onValueChange={(value, details) => {
          // Escape would remove every interest. It still closes the popup.
          if (details.reason === "escape-key") {
            details.allowPropagation()
            return details.cancel()
          }
          changeGenres(value)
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
            placeholder={text.interestsPlaceholder}
            aria-label={text.interests}
            className="text-[14px] text-am-label placeholder:text-am-secondary-label"
          />
        </ComboboxInputGroup>

        <SettingsError
          message={addError || (invalid ? text.interestsError : undefined)}
        />

        <SettingsInterestChips interests={selectedGenres} />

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
