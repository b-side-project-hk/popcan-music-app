"use client"

import { createContext, useState } from "react"

const InterestsContext = createContext<
  [string[], React.Dispatch<React.SetStateAction<string[]>>]
>([[], () => {}])

function InterestsProvider({ children }: { children: React.ReactNode }) {
  const interests = useState<string[]>([])

  return (
    <InterestsContext.Provider value={interests}>
      {children}
    </InterestsContext.Provider>
  )
}

export { InterestsContext, InterestsProvider }
