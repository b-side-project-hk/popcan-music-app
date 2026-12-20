"use client"

import { createContext, useContext } from "react"

export type SessionUser = { imageUrl: string | null }

const UserContext = createContext<SessionUser | null>(null)

function useUser() {
  return useContext(UserContext)
}

function UserProvider({
  user,
  children,
}: {
  user: SessionUser | null
  children: React.ReactNode
}) {
  return <UserContext.Provider value={user}>{children}</UserContext.Provider>
}

export { UserProvider, useUser }
