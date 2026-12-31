import { getRequestLanguage } from "@/lib/language"

import { LanguageSwitch } from "./language-switch"

export default async function OnboardingLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center bg-[radial-gradient(90%_55%_at_50%_100%,color-mix(in_srgb,var(--am-brand)_45%,transparent),color-mix(in_srgb,var(--am-brand)_12%,transparent)_60%,transparent)] px-6 pt-20 pb-12 sm:py-12">
      <LanguageSwitch current={await getRequestLanguage()} />
      {children}
    </main>
  )
}
