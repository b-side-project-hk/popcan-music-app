import type { Text } from "@workspace/shared/i18n"

type CodeEmailProps = {
  text: Text["email"]
  intro: string
  code: string
}

export function CodeEmail({ text, intro, code }: CodeEmailProps) {
  return (
    <html>
      <body style={{ fontFamily: "sans-serif", color: "#111111" }}>
        <p>{intro}</p>
        <p>{text.codeLabel}</p>
        <p
          style={{
            fontSize: "32px",
            fontWeight: "bold",
            letterSpacing: "8px",
            fontFamily: "monospace",
          }}
        >
          {code}
        </p>
        <p>{text.expires}</p>
        <p style={{ color: "#666666" }}>{text.ignore}</p>
      </body>
    </html>
  )
}
