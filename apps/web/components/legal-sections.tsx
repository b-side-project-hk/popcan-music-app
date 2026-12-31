import type { LegalSection } from "@workspace/shared/legal/terms"

export function LegalSections({ sections }: { sections: LegalSection[] }) {
  return sections.map((section) => (
    <section key={section.heading}>
      <h2 className="font-semibold">{section.heading}</h2>
      <p className="mt-1 text-muted-foreground">{section.body}</p>
    </section>
  ))
}
