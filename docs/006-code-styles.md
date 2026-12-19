# Both languages

- **Keep it simple:** Write simple, direct code. Avoid unnecessary complexity, overengineering and fancy approaches.
- **Comments:** Prefer clear code over comments. Only explain logic that is not obvious, unusual or important. Use short, simple sentences.
- **Long notes:** Put long explanations in `docs/`, not in code comments.
- **Clean up:** Delete unused imports, dead code and boilerplate comments before finishing a task.

# TypeScript

- **Checks:** Run `pnpm format`, `pnpm lint` and `pnpm typecheck` before finishing a task.
- **Simple types:** Write simple, explicit types. Avoid `any`, complex generics, conditional types and type utility maps.
- **Where types go:** Data shapes used across pages go in `packages/shared/src/types.ts`. Import them with `import type`. A type used in only one file stays in that file. Do not add a `/types` folder.
- **No repeated types:** If a Zod schema or Drizzle table already describes the data, get the type from it.
- **Mock data:** Keep it in `packages/shared/src/mock-data.ts`, typed with `packages/shared/src/types.ts`. Import it from `@workspace/shared/mock-data`. Never write it inside components or pages.
- **Component size:** Keep components under 150 lines. Split bigger ones into smaller components in the same folder.
- **Exports:** Use named exports. Use `export default` only where Next.js or a config file needs it.
- **Settings:** Do not hide limits, defaults or URLs inside the code. Keep each one in exactly one of these places:
  - **`.env`**, with a placeholder in `.env.example`: secrets, and values that differ between machines, e.g. output paths and server URLs.
  - **A named `UPPER_CASE` constant** at the top of the file that uses it: values that are the same everywhere, e.g. text lengths, list sizes, defaults, thresholds, timeouts and retry counts.
  - **A parameter:** values the caller should choose.

## Styling (Tailwind CSS and shadcn)

- **Design system:** Always check the `design-system` folder when working with components or styling.
- **Base components:** Edit shadcn components directly in `packages/ui/src/components`. Do not create extra wrapper components. Import them from `@workspace/ui/components/*`.
- **Colours:** Use the colours in `packages/ui/src/styles/globals.css`, not hex codes.
- **App text:** Put all text users see in `packages/shared/src/i18n`, in English and 繁體中文.

# Python (apps/etl)

- **Checks:** Run Ruff, mypy and pytest before finishing a task.
- **No global variables or hard-coded values:** Do not use global variables, and do not hard-code tunable values in code (unless for special cases like loggers, regex patterns and fixed facts, such as role names). Marking a module-level name `Final` or writing it in `UPPER_CASE` does not make it acceptable. This covers limits and bounds (for example minimum and maximum song counts, text lengths, list sizes), defaults, thresholds, weights, timeouts, retry counts, URLs, model names, and file paths. Each such value must live in exactly one of these places:
  - **`.env`** (with a placeholder in `.env.example`) for secrets and values that differ between machines or deployments: API keys, URLs, providers.
  - **`apps/etl/config.toml`** (committed) for application tuning that is reviewed with the code and shared by every environment: limits, bounds, defaults, pool sizes. Add the key named after its `Settings` field; never put secrets here.
  - **A parameter** of the function or method that uses it, supplied by its caller.

  `apps/etl/config.py` (the `Settings` class) loads both files into one typed object and validates them. A new setting is declared there and listed in exactly one of `.env.example` or `apps/etl/config.toml`. Pass configuration in (hand down `Settings` or the specific values) instead of importing it as a global.

  Env vars that only Docker Compose reads are listed in `.env.example`, with a comment that says what reads them.
- **Minimize inline comments:** Prefer clear, self-explanatory code over comments. Avoid inline comments unless they explain a non-obvious, exceptional, or otherwise important piece of logic.
- **Short comments:** Write comments in short, simple sentences and cover only the important details. Keep docstrings short too.
- **Long notes:** Put long explanations in `docs/`, not in code comments.
- **Function names:** Name functions and methods in `verb_object` form, and keep the names short.
- **Internal names:** Prefix methods, module-level functions, and attributes with a single underscore when they are only used inside their class or module. Do not use a double underscore.
- **PEP 8/257 documentation:** All classes, methods, and functions must have appropriate PEP-style (Google style) docstrings describing their purpose and, where useful, their parameters, return values.
- **Type hints:** All function and method parameters must have explicit type hints, and all functions and methods must have an explicit return type annotation. Use precise types rather than overly broad types such as `Any` whenever practical.
- **Database:** Never create or change tables from Python, because Drizzle owns them. Pass values as query parameters, never inside the SQL text.
