import type { Language, Text } from "@workspace/shared/i18n"

export const LOGO_CONTENT_ID = "logo"

// Emails cannot read CSS variables. These match packages/ui/src/styles/globals.css.
const LABEL = "#1d1d1f"
const FILL = "#f5f5f7"
const BORDER = "#e5e5e5"
const FONT_SANS =
  '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif'
const FONT_MONO = "Menlo, Consolas, monospace"

type CodeEmailProps = {
  text: Text
  language: Language
  intro: string
  code: string
}

export function CodeEmail({ text, language, intro, code }: CodeEmailProps) {
  return (
    <html lang={language}>
      <body
        style={{ margin: 0, padding: "0 16px", backgroundColor: "#ffffff" }}
      >
        {/* Email apps lay out tables more reliably than divs. */}
        <table
          role="presentation"
          align="center"
          width="100%"
          cellPadding={0}
          cellSpacing={0}
          style={{
            maxWidth: "480px",
            margin: "0 auto",
            fontFamily: FONT_SANS,
            fontSize: "16px",
            lineHeight: "24px",
            color: LABEL,
          }}
        >
          <tbody>
            <tr>
              <td
                style={{
                  padding: "32px 0 20px",
                  borderBottom: `1px solid ${BORDER}`,
                }}
              >
                <img
                  src={`cid:${LOGO_CONTENT_ID}`}
                  alt=""
                  width={22}
                  height={40}
                  style={{ verticalAlign: "middle" }}
                />
                <span
                  style={{
                    paddingLeft: "8px",
                    fontSize: "26px",
                    fontWeight: 600,
                    letterSpacing: "-0.02em",
                    verticalAlign: "middle",
                  }}
                >
                  {text.appName}
                </span>
              </td>
            </tr>
            <tr>
              <td style={{ padding: "28px 0 24px" }}>{intro}</td>
            </tr>
            <tr>
              <td style={{ paddingBottom: "4px", fontSize: "14px" }}>
                {text.email.codeLabel}
              </td>
            </tr>
            <tr>
              <td
                style={{
                  padding: "20px 18px",
                  borderRadius: "4px",
                  backgroundColor: FILL,
                  fontFamily: FONT_MONO,
                  fontSize: "26px",
                  lineHeight: "32px",
                  letterSpacing: "3px",
                }}
              >
                {code}
              </td>
            </tr>
            <tr>
              <td style={{ padding: "20px 0 12px" }}>{text.email.expires}</td>
            </tr>
            <tr>
              <td style={{ paddingBottom: "32px" }}>{text.email.ignore}</td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>
  )
}
