# shadcn/ui monorepo template

This is a Next.js monorepo template with shadcn/ui.

## Getting started

Run `pnpm install && pnpm dev` to start the app.

## Database

Run `pnpm reseed` to rebuild the local database from `data/app_data.dump`. It permanently deletes the current local database first. The song pictures are read from `mock_data/article_images/`, which is not in git.

## Adding components

To add components to your app, run the following command at the root of your `web` app:

```bash
pnpm dlx shadcn@latest add button -c apps/web
```

This will place the ui components in the `packages/ui/src/components` directory.

## Using components

To use the components in your app, import them from the `ui` package.

```tsx
import { Button } from "@workspace/ui/components/button";
```
