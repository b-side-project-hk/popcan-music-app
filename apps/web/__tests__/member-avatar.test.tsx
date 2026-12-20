import { renderToStaticMarkup } from "react-dom/server"
import { expect, test } from "vitest"

import { CURRENT_USER } from "@workspace/shared/mock-data"
import { MemberAvatar } from "@/components/member-avatar"

test("MemberAvatar shows the member's initials", () => {
  const html = renderToStaticMarkup(
    <MemberAvatar member={CURRENT_USER} className="size-8" />
  )

  expect(html).toContain(CURRENT_USER.initials)
})
