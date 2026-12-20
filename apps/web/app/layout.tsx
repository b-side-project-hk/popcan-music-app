import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"

import { getText } from "@workspace/shared/i18n"
import { getRequestLanguage } from "@/lib/language"
import "@workspace/ui/globals.css"
import { AppShell } from "@/components/app-shell"
import { FeedbackProvider } from "@/components/feedback-provider"
import { InterestsProvider } from "@/components/interests-provider"
import { TextProvider } from "@/components/text-provider"
import { UserProvider } from "@/components/user-provider"
import { getSessionUser } from "@/lib/session"
import { cn } from "@workspace/ui/lib/utils"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
})

export const metadata: Metadata = {
  title: "PopCan",
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const language = await getRequestLanguage()
  const sessionUser = await getSessionUser()
  const user = sessionUser ? { imageUrl: sessionUser.image ?? null } : null

  return (
    <html
      lang={language}
      className={cn(
        "scroll-smooth antialiased",
        fontMono.variable,
        "font-sans",
        geist.variable
      )}
    >
      <body className="flex min-h-svh flex-col">
        <TextProvider text={getText(language)}>
          <UserProvider user={user}>
            <FeedbackProvider>
              <InterestsProvider>
                <AppShell>{children}</AppShell>
              </InterestsProvider>
            </FeedbackProvider>
          </UserProvider>
        </TextProvider>
      </body>
    </html>
  )
}
