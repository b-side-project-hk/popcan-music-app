import { createHash, createHmac } from "node:crypto"

// A signed link, made the way AWS Signature Version 4 does it. R2 takes the same.
export function presignUrl({
  method,
  url,
  headers = {},
  region,
  accessKeyId,
  secretAccessKey,
  expiresSeconds,
  date,
}: {
  method: "GET" | "PUT" | "DELETE"
  url: string
  // Headers the caller must send with exactly these values. Names in lower case.
  headers?: Record<string, string>
  region: string
  accessKeyId: string
  secretAccessKey: string
  expiresSeconds: number
  date: Date
}): string {
  const target = new URL(url)
  const time = date.toISOString().replace(/[-:]|\.\d{3}/g, "")
  const day = time.slice(0, 8)
  const scope = `${day}/${region}/s3/aws4_request`
  const signed = Object.entries({ ...headers, host: target.host }).sort(
    ([a], [b]) => (a < b ? -1 : 1)
  )
  const signedNames = signed.map(([name]) => name).join(";")

  // The names are already in the order the signature needs.
  const query = Object.entries({
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${accessKeyId}/${scope}`,
    "X-Amz-Date": time,
    "X-Amz-Expires": String(expiresSeconds),
    "X-Amz-SignedHeaders": signedNames,
  })
    .map(([name, value]) => `${name}=${encodeURIComponent(value)}`)
    .join("&")

  const request = [
    method,
    target.pathname,
    query,
    ...signed.map(([name, value]) => `${name}:${value}`),
    "",
    signedNames,
    "UNSIGNED-PAYLOAD",
  ].join("\n")
  const toSign = [
    "AWS4-HMAC-SHA256",
    time,
    scope,
    createHash("sha256").update(request).digest("hex"),
  ].join("\n")

  const hmac = (key: string | Buffer, data: string) =>
    createHmac("sha256", key).update(data).digest()
  const key = [day, region, "s3", "aws4_request"].reduce<string | Buffer>(
    hmac,
    `AWS4${secretAccessKey}`
  )
  const signature = hmac(key, toSign).toString("hex")

  return `${target.origin}${target.pathname}?${query}&X-Amz-Signature=${signature}`
}
