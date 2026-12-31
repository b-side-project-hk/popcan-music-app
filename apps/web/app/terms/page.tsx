import { getText } from "@workspace/shared/i18n"
import { TERMS } from "@workspace/shared/legal/terms"
import { LegalSections } from "@/components/legal-sections"
import { getRequestLanguage } from "@/lib/language"

// Google sign-in needs a public address for this text.
export default async function TermsPage() {
  const language = await getRequestLanguage()

  return (
    <main className="flex min-w-0 flex-1 flex-col px-5 py-6">
      <div className="flex max-w-2xl flex-col gap-4">
        <h1 className="text-2xl font-semibold tracking-[-0.01em] text-am-label">
          {getText(language).signIn.termsTitle}
        </h1>
        <LegalSections sections={TERMS[language]} />
      </div>
    </main>
  )
}
