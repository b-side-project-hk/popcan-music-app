import { createRequire } from "node:module"
import { hashPassword } from "../packages/shared/src/auth/password.ts"

const require = createRequire(
  new URL("../packages/shared/package.json", import.meta.url)
)
const { Client } = require("pg")

export default async function setup() {
  const client = new Client({ connectionString: process.env.E2E_DATABASE_URL })
  await client.connect()
  try {
    await client.query(
      "truncate public.users, public.verifications, public.rate_limits, curated.songs, curated.albums, curated.artists restart identity cascade"
    )
    await client.query(
      "insert into curated.songs (id, song_name, release_date) values (1, 'Browser Test Song', '2024-01-01'), (2, 'Second Test Song', '2024-01-02')"
    )
    const password = await hashPassword("Browser test password 42!")
    for (const [id, name, email] of [
      [
        "00000000-0000-4000-8000-000000000001",
        "Alice Tester",
        "alice@example.com",
      ],
      ["00000000-0000-4000-8000-000000000002", "Bob Tester", "bob@example.com"],
    ]) {
      await client.query(
        "insert into public.users (id, name, first_name, last_name, email, email_verified, terms_accepted_at) values ($1, $2, $3, $4, $5, true, now())",
        [id, name, name.split(" ")[0], "Tester", email]
      )
      await client.query(
        "insert into public.accounts (user_id, provider_id, account_id, password) values ($1::uuid, 'credential', $1::text, $2)",
        [id, password]
      )
    }
  } finally {
    await client.end()
  }
}
