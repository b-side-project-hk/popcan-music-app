export default function OnboardingLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-[radial-gradient(90%_55%_at_50%_100%,color-mix(in_srgb,var(--am-red)_32%,transparent),color-mix(in_srgb,var(--am-red)_8%,transparent)_60%,transparent)] px-6 py-12">
      {children}
    </main>
  )
}
