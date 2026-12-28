# Root

- .github/workflows/ci.yml: lint, type checks and tests
- .github/workflows/deploy-staging.yml: deploy to staging
- .github/workflows/deploy-production.yml: deploy to production
- .github/workflows/etl.yml: scheduled data pipeline job
- .github/workflows/db-backup.yml: weekly DB backup to R2
- docker-compose.yml: local dev db
- design-system/: design reference, check before styling
- docs/: planning documents
- e2e/: Playwright tests
- scripts/: one-off scripts, e.g. fill the dev db with test data

# apps/web (Next.js: frontend and backend)

- apps/web/app/: pages, plus components used by only one page. Pages load their first data from the db on the server
- apps/web/app/api: endpoints for everything else, e.g. search, load more, side panels, saves and Better Auth
- apps/web/components: components used by more than 1 page
- apps/web/lib: helpers for this app only
- apps/web/public: font and logo
- apps/web/__tests__: Vitest tests

# apps/etl (Python data pipeline)

- apps/etl: gets songs, credits and charts, and saves them in the db
- apps/etl/providers: calls to my903, Apple Music and Spotify
- apps/etl/fetch: stores new my903 articles as they come
- apps/etl/transform: turns raw rows into clean ones
- apps/etl/links: rules that match songs to platform links
- apps/etl/common: database, logging and other shared code
- apps/etl/tests/: pytest tests

# packages/shared (for web, and maybe mobile later)

- packages/shared/drizzle: .sql migration files
- packages/shared/src/schemas: Zod checks for incoming data (the data in runtime)
- packages/shared/src/auth: Better Auth setup
- packages/shared/src/db: db client, schema.ts (all tables), shared queries
- packages/shared/src/email: sends emails with Resend
- packages/shared/src/email/templates: React Email templates
- packages/shared/src/i18n: app text in English and 繁體中文
- packages/shared/src/legal: Terms of Service and Privacy Policy
- packages/shared/src/__tests__/: Vitest tests
- packages/shared/src/types.ts: data shapes used across pages (only for type checking, not for the check in runtime)

# Other packages

- packages/ui: shadcn base components, global styles
- packages/eslint-config: shared ESLint settings
- packages/typescript-config: shared TypeScript settings
