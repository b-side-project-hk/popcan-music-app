import Image from "next/image"

export default function OnboardingLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-[radial-gradient(90%_55%_at_50%_100%,color-mix(in_srgb,var(--am-red)_32%,transparent),color-mix(in_srgb,var(--am-red)_8%,transparent)_60%,transparent)] px-6 py-12">
      <div className="flex items-center text-[36px] leading-none font-semibold tracking-[-0.02em] text-am-label">
        <Image src="/logo.svg" alt="" width={60} height={60} className="-mr-1.5" />
        PopCan
      </div>
      {children}
    </main>
  )
}
