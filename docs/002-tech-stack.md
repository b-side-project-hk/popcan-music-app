# Frontend

- Next.js: app framework
- React: UI
- TypeScript: language
- Tailwind CSS: styling
- shadcn: components
- Base UI: component behaviour
- Lucide: icons
- i18n: app text in English and 繁體中文
- pnpm: packages
- Turborepo: monorepo tasks
- Prettier: formatting

# Backend

- Node.js 26: runtime, same pinned version for local, CI and Vercel. pnpm downloads the version set in `pnpm-workspace.yaml`
- Next.js: server code, in the same app as the frontend
- Resend: email
- Better Auth: create session in db, browser stores session cookies. Also makes the 6-digit email codes, and stores them hashed
- Better Auth Have I Been Pwned plugin: rejects leaked passwords
- Argon2id: hashes passwords, built into Node.js
- Zod: checks that incoming data is valid, e.g. forms
- React Email: email templates, sent by Resend

# Data Pipeline

- Python 3.14: gets songs, credits and the weekly Chinese chart from my903
- uv: Python packages
- psycopg: connects Python to Postgres

# Testing

- Vitest: tests for the TypeScript code
- pytest: tests for the Python data pipeline
- Playwright: tests the app in a real browser
- ESLint: TypeScript code checks
- Ruff: Python code checks
- mypy: Python type checks

# DB

- Postgres: main database
- Drizzle ORM: defines tables and runs queries in TypeScript. Owns all tables, including the data pipeline's
- pg: connects Drizzle to Postgres

# Infra / CI-CD

- Vercel: hosts the Next.js app (frontend and backend)
- Supabase: hosts the PostgreSQL database, with the Data API turned off (we only connect with Drizzle and the data pipeline)
- Cloudflare R2: object storage for assets like photos, and song images from the data pipeline. Browser uploads photos straight to R2, not through Vercel
- GitHub Actions: CI workflow, deploy from staging to production, scheduled data pipeline job, and weekly DB backup saved to a private R2 bucket
- Sentry: monitoring, try the free plan (with personal data scrubbed)
- Vercel Environment Variables: secrets for the app
- GitHub Actions secrets: secrets for the data pipeline and DB backup

# Local development

- Docker: dev db
- Docker Compose: starts the dev db with one command

# Remarks

- Github repo will be set public
- Prepare a domain name
- Rate limits: store Better Auth's in the database. Otherwise the limit on wrong password tries won't work reliably on Vercel, because its server copies don't share memory.
