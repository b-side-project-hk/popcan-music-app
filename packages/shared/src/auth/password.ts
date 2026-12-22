import { argon2, randomBytes, timingSafeEqual } from "node:crypto"

const MEMORY_KIB = 19456
const PASSES = 2
const LANES = 1
const SALT_BYTES = 16
const HASH_BYTES = 32

function runArgon2(
  password: string,
  salt: Buffer,
  memory: number,
  passes: number,
  lanes: number,
  hashBytes: number
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    argon2(
      "argon2id",
      {
        message: password,
        nonce: salt,
        memory,
        passes,
        parallelism: lanes,
        tagLength: hashBytes,
      },
      (error, key) => (error ? reject(error) : resolve(key))
    )
  })
}

// Returns a PHC string, so the settings are stored inside the hash.
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES)
  const hash = await runArgon2(
    password,
    salt,
    MEMORY_KIB,
    PASSES,
    LANES,
    HASH_BYTES
  )
  const settings = `m=${MEMORY_KIB},t=${PASSES},p=${LANES}`
  return `$argon2id$v=19$${settings}$${salt.toString("base64url")}$${hash.toString("base64url")}`
}

export async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const parts = stored.split("$")
  const match = /^m=(\d+),t=(\d+),p=(\d+)$/.exec(parts[3] ?? "")
  if (parts[1] !== "argon2id" || !match || !parts[4] || !parts[5]) return false

  const expected = Buffer.from(parts[5], "base64url")
  const actual = await runArgon2(
    password,
    Buffer.from(parts[4], "base64url"),
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    expected.length
  )
  return timingSafeEqual(actual, expected)
}
