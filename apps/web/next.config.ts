import { existsSync } from "node:fs"

import type { NextConfig } from "next"

// The only .env is in the repo root.
if (existsSync("../../.env")) process.loadEnvFile("../../.env")

const IMAGE_CACHE_SECONDS = 31 * 24 * 60 * 60

const pictureHost = process.env.R2_PUBLIC_URL
  ? new URL("**", process.env.R2_PUBLIC_URL)
  : null

const nextConfig: NextConfig = {
  distDir: process.env.E2E_DATABASE_URL ? ".next/e2e" : ".next",
  transpilePackages: ["@workspace/ui"],
  images: {
    remotePatterns: pictureHost ? [pictureHost] : [],
    minimumCacheTTL: IMAGE_CACHE_SECONDS,
  },
}

export default nextConfig
