# Repository Guidelines

## Project Structure & Module Organization

- `app/`: Next.js App Router entrypoints (`app/layout.tsx`, `app/page.tsx`) and global styles (`app/globals.css`).
- `components/`: page sections and reusable React components.
- `components/ui/`: shadcn/ui-style primitives (Radix UI + Tailwind). Prefer minimal, scoped edits here.
- `hooks/`: shared React hooks (also aliased via `@/hooks`).
- `lib/`: utilities and shared helpers (for example `lib/utils.ts`, aliased via `@/lib`).
- `public/`: static assets served at `/` (icons, placeholder images, etc.).
- `styles/`: additional/legacy CSS (use only if referenced by the app).

Import aliases are configured in `tsconfig.json` (for example `@/components`, `@/lib`, `@/hooks`).

## Build, Test, and Development Commands

This repo uses `pnpm` and Next.js:

- `pnpm install`: install dependencies.
- `pnpm dev`: run locally (default: `http://localhost:3000`).
- `pnpm build`: production build.
- `pnpm start`: serve the production build.
- `pnpm lint`: run ESLint across the repo.

To enable image generation, create `.env.local` with `OPENROUTER_API_KEY` (see `.env.local.example`).

## Coding Style & Naming Conventions

- TypeScript + React (functional components, hooks). Use named exports for components (match `components/*`).
- Formatting: 2-space indentation, double quotes, and no semicolons (match existing files).
- Tailwind: prefer utility classes; extract repeated UI into `components/` rather than duplicating long class strings.
- Keep imports using `@/…` aliases instead of deep relative paths.

## Testing Guidelines

No automated test framework is configured yet. If you add tests, keep them close to the code (for example `components/__tests__/…`) and use `*.test.ts(x)` naming so tooling can be added later without churn.

## Commit & Pull Request Guidelines

- This workspace does not include a `.git/` history, so there are no existing commit conventions to follow. Use Conventional Commits (for example `feat: …`, `fix: …`, `chore: …`) for consistency.
- PRs should include: a short summary, verification steps, and screenshots/GIFs for UI changes.
- Before requesting review, run: `pnpm lint` and `pnpm build`.

## Configuration Notes

- `next.config.mjs` currently sets `typescript.ignoreBuildErrors: true`; don’t rely on this—keep changes type-safe and locally buildable.
- `images.unoptimized: true` is enabled; if you change image handling, update `next.config.mjs` and document the new behavior.
