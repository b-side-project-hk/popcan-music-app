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

## Styling & UI Components (Tailwind CSS & Shadcn UI)
- **Design System Reference:** Always refer to the `design-system` folder when working with components or styling.
- **Shadcn Code Ownership:** Components in `@/components/ui` are editable source code. Modify them directly instead of creating extra component wrapper layers.

## Code Style & TypeScript
- Write simple, explicit TypeScript types. Avoid complex generics, conditional types, or over-engineered type utility maps.
- Keep components under 150 lines. If a component grows too large, break it into smaller sub-components co-located in the same directory.
- Delete unused imports, dead code, and standard boilerplate comments before finishing a task.
- **Type Storage:** Define shared types in a `types.ts` file co-located in the folder/route that owns them (never a global `/types` directory). Data and component files import from it with `import type { X } from "./types"` instead of declaring their own inline types.
- **Mock Data Storage:** Keep all mock/sample data in `packages/shared/src/mock-data.ts`, typed against `packages/shared/src/types.ts`. Never hardcode arrays of mock data inline in components or pages — import them from `@workspace/shared/mock-data`.