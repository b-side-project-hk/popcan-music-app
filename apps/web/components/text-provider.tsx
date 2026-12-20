"use client"

import { createContext, useContext } from "react"

import type { Text } from "@workspace/shared/i18n"
import { getText } from "@workspace/shared/i18n"

const TextContext = createContext<Text>(getText("en"))

function useText() {
  return useContext(TextContext)
}

function TextProvider({
  text,
  children,
}: {
  text: Text
  children: React.ReactNode
}) {
  return <TextContext.Provider value={text}>{children}</TextContext.Provider>
}

export { TextProvider, useText }
