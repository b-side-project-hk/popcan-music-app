import { createElement } from "react"
import { Resend } from "resend"

import { getText, type Language } from "@workspace/shared/i18n"
import { CodeEmail } from "@workspace/shared/email/templates/code-email"

export type CodeEmailReason = "sign-up" | "password-reset"

type SendCodeEmailInput = {
  to: string
  code: string
  reason: CodeEmailReason
  language: Language
}

export async function sendCodeEmail({
  to,
  code,
  reason,
  language,
}: SendCodeEmailInput): Promise<void> {
  const text = getText(language).email
  const isSignUp = reason === "sign-up"
  const subject = isSignUp ? text.signUpSubject : text.resetSubject
  const intro = isSignUp ? text.signUpIntro : text.resetIntro
  const plainText = [
    intro,
    "",
    `${text.codeLabel}: ${code}`,
    "",
    text.expires,
    text.ignore,
  ].join("\n")

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("RESEND_API_KEY is missing")
    }
    console.log(
      `[email not sent] To: ${to}\nSubject: ${subject}\n\n${plainText}`
    )
    return
  }

  const from = process.env.EMAIL_FROM
  if (!from) throw new Error("EMAIL_FROM is missing")

  const { error } = await new Resend(apiKey).emails.send({
    from,
    to,
    subject,
    react: createElement(CodeEmail, { text, intro, code }),
    text: plainText,
  })
  if (error) {
    console.error(`Resend failed: ${error.name}: ${error.message}`)
    throw new Error(`Could not send email: ${error.name}`)
  }
}
