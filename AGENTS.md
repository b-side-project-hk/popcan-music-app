# Agent Instructions

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

## Core Philosophy & Anti-Over-Engineering
- **YAGNI & KISS:** Write the simplest code that works. Never build for hypothetical future requirements.
- **Minimal Abstraction Rule:** Do not create custom hooks, wrapper functions, or utility files unless code is duplicated at least 3 times.
- **No Extra Dependencies:** Rely on standard Node.js/Web APIs and built-in Next.js features. Do not install npm packages without explicit approval.
- **Direct Code Over Clean Architecture:** Avoid unnecessary design patterns (factories, strategies, heavy repository layers). Keep components and logic direct and concrete.

## Next.js Architecture Guidelines
- **Server Components First:** Default to React Server Components (RSC). Only add `'use client'` at the lowest possible leaf component that strictly requires state, hooks, or browser event listeners.
- **Page Loads:** Pages get their first data on the server. Read the database directly inside async Server Components, and do not call our own endpoints from there.
- **Everything Else Calls Endpoints:** Search, load more, side panels and all saves call the endpoints in `docs/005-api-routes.md` from the browser. Use plain `fetch`, or Better Auth's own client for its endpoints. Do not use Server Actions. Do not add custom fetch clients or state managers unless asked.
- **Shared Logic:** Keep queries and permission checks in `packages/shared`, so pages and endpoints use the same code.
- **App Router Conventions:** Stick strictly to Next.js patterns (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, and `route.ts` for endpoints).
- **Flat Co-location:** Keep styles, sub-components, and helpers inside the route folder where they are used. Only move items to global `/components` or `/lib` if shared across multiple routes.
- **Shared Components:** If a component ends up identical (or near-identical) across two or more routes, do not keep duplicate copies — move the single implementation to `apps/web/components/` and import it via the `@/components/*` alias. Delete the per-route copies rather than leaving them alongside the shared one.

## Code Style & Styling
Read and follow @docs/006-code-styles.md before writing or styling any code, in TypeScript or Python.
