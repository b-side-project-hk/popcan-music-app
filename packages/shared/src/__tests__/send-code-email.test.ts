import { afterEach, beforeEach, expect, test, vi } from "vitest"

const send = vi.fn()

vi.mock("resend", () => ({
  Resend: class {
    emails = { send }
  },
}))

const { sendCodeEmail } =
  await import("@workspace/shared/email/send-code-email")

beforeEach(() => {
  send.mockReset()
  send.mockResolvedValue({ data: { id: "1" }, error: null })
  vi.stubEnv("RESEND_API_KEY", "re_test_key")
  vi.stubEnv("EMAIL_FROM", "PopCan <onboarding@resend.dev>")
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

test("sends the English sign-up email", async () => {
  await sendCodeEmail({
    to: "a@b.com",
    code: "123456",
    reason: "sign-up",
    language: "en",
  })
  const args = send.mock.calls[0]![0]
  expect(args.to).toBe("a@b.com")
  expect(args.from).toBe("PopCan <onboarding@resend.dev>")
  expect(args.subject).toBe("Your PopCan sign-up code")
  expect(args.text).toContain("123456")
  expect(args.text).toContain("10 minutes")
  expect(args.react).toBeDefined()
  expect(args.attachments[0].contentId).toBe("logo")
})

test("sends the English password reset email", async () => {
  await sendCodeEmail({
    to: "a@b.com",
    code: "654321",
    reason: "password-reset",
    language: "en",
  })
  const args = send.mock.calls[0]![0]
  expect(args.subject).toBe("Your PopCan password reset code")
  expect(args.text).toContain("reset your PopCan password")
})

test("sends the Chinese sign-up and reset emails", async () => {
  await sendCodeEmail({
    to: "a@b.com",
    code: "111111",
    reason: "sign-up",
    language: "zh-Hant",
  })
  await sendCodeEmail({
    to: "a@b.com",
    code: "222222",
    reason: "password-reset",
    language: "zh-Hant",
  })
  expect(send.mock.calls[0]![0].subject).toBe("你的 PopCan 註冊驗證碼")
  expect(send.mock.calls[0]![0].text).toContain("10 分鐘")
  expect(send.mock.calls[1]![0].subject).toBe("你的 PopCan 密碼重設驗證碼")
})

test("prints the email and sends nothing without a key", async () => {
  vi.stubEnv("RESEND_API_KEY", "")
  const log = vi.spyOn(console, "log").mockImplementation(() => {})
  await sendCodeEmail({
    to: "a@b.com",
    code: "123456",
    reason: "sign-up",
    language: "en",
  })
  expect(send).not.toHaveBeenCalled()
  expect(log.mock.calls[0]![0]).toContain("123456")
})

test("fails in production without a key", async () => {
  vi.stubEnv("RESEND_API_KEY", "")
  vi.stubEnv("NODE_ENV", "production")
  await expect(
    sendCodeEmail({
      to: "a@b.com",
      code: "123456",
      reason: "sign-up",
      language: "en",
    })
  ).rejects.toThrow("RESEND_API_KEY")
})

test("fails on a Resend error and logs no code or key", async () => {
  send.mockResolvedValue({
    data: null,
    error: { name: "validation_error", message: "Bad address" },
  })
  const error = vi.spyOn(console, "error").mockImplementation(() => {})
  await expect(
    sendCodeEmail({
      to: "a@b.com",
      code: "123456",
      reason: "sign-up",
      language: "en",
    })
  ).rejects.toThrow("Could not send email")
  const logged = JSON.stringify(error.mock.calls)
  expect(logged).not.toContain("123456")
  expect(logged).not.toContain("re_test_key")
})
