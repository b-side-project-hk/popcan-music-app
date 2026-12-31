import type { Language } from "@workspace/shared/i18n"
import { PRIVACY } from "@workspace/shared/legal/privacy"
import { TERMS } from "@workspace/shared/legal/terms"
import { LegalDialog } from "@/components/legal-dialog"
import { useText } from "@/components/text-provider"

const LINK_CLASS =
  "text-[11px] text-am-secondary-label no-underline hover:underline any-pointer-coarse:min-h-10"

function LegalLinks({ language }: { language: Language }) {
  const { sidebar, signIn } = useText()

  return (
    <div className="mt-auto flex gap-3 px-[15px] pt-4">
      <LegalDialog
        label={sidebar.terms}
        title={signIn.termsTitle}
        sections={TERMS[language]}
        className={LINK_CLASS}
      />
      <LegalDialog
        label={sidebar.privacy}
        title={signIn.privacyTitle}
        sections={PRIVACY[language]}
        className={LINK_CLASS}
      />
    </div>
  )
}

export { LegalLinks }
