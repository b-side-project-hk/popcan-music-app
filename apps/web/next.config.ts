import { existsSync } from "node:fs"

import type { NextConfig } from "next"

// The only .env is in the repo root.
if (existsSync("../../.env")) process.loadEnvFile("../../.env")

const nextConfig: NextConfig = {
  transpilePackages: ["@workspace/ui"],
}

export default nextConfig
