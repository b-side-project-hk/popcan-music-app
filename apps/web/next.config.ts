import { existsSync } from "node:fs"

import type { NextConfig } from "next"

// The only .env is in the repo root.
if (existsSync("../../.env")) process.loadEnvFile("../../.env")

// The seed's artist photos are on these sites.
const ARTIST_PHOTO_HOSTS = [
  "commons.wikimedia.org",
  "upload.wikimedia.org",
  "image-cdn-ak.spotifycdn.com",
  "image-cdn-fa.spotifycdn.com",
]

const pictureHost = process.env.R2_PUBLIC_URL
  ? new URL("**", process.env.R2_PUBLIC_URL)
  : null

const nextConfig: NextConfig = {
  distDir: process.env.E2E_DATABASE_URL ? ".next/e2e" : ".next",
  transpilePackages: ["@workspace/ui"],
  images: {
    remotePatterns: [
      ...(pictureHost ? [pictureHost] : []),
      // An object, because some photo links end in a query string.
      ...ARTIST_PHOTO_HOSTS.map((hostname) => ({
        protocol: "https" as const,
        hostname,
      })),
    ],
  },
}

export default nextConfig
