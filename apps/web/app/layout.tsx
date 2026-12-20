import type { Metadata } from "next"
import { cookies } from "next/headers"
import { Geist, Geist_Mono } from "next/font/google"

import { getLanguage, getText, LANGUAGE_COOKIE } from "@workspace/shared/i18n"
import "@workspace/ui/globals.css"
import { AppShell } from "@/components/app-shell"
import { InterestsProvider } from "@/components/interests-provider"
import { TextProvider } from "@/components/text-provider"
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
  const cookieStore = await cookies()
  const language = getLanguage(cookieStore.get(LANGUAGE_COOKIE)?.value)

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
          <InterestsProvider>
            <AppShell>{children}</AppShell>
          </InterestsProvider>
        </TextProvider>
      </body>
    </html>
  )
}
