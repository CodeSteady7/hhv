# Repository Guidelines

## Project Structure & Module Organization
This repository is a Next.js 16 App Router project in `app/`. Route folders map directly to URLs, including `app/login/`, `app/admin/form/`, and `app/api/health/database/route.ts`. Shared server code lives in `lib/`, with auth helpers under `lib/auth/` and the SQL Server pool in `lib/sqlserver.ts`. Static assets belong in `public/`, including `public/images/`. Root config lives in `next.config.ts`, `tsconfig.json`, and `eslint.config.mjs`.

Use the `@/` alias for internal imports, for example `@/lib/auth/session`.

## Build, Test, and Development Commands
- `npm install`: install dependencies.
- `npm run dev`: start the local dev server on `http://localhost:3000`.
- `npm run build`: create a production build and surface route or type issues.
- `npm run start`: serve the production build locally.
- `npm run lint`: run ESLint with the Next.js core-web-vitals and TypeScript rules.

## Change Approval Workflow
Before making any code, configuration, schema, or content change, prepare a short implementation plan and share it with the user for review. Do not start implementation until the user gives explicit approval. If the agreed scope changes during execution, pause, update the plan, and ask for approval again before continuing.

## Coding Style & Naming Conventions
Write TypeScript with strict-mode assumptions and match the current style: 2-space indentation, semicolons, and double quotes. Use PascalCase for React components, camelCase for functions and variables, and kebab-case for route segment folders. Keep route-specific server actions beside the route, such as `app/login/actions.ts`. Put reusable server logic in `lib/` instead of page files. Tailwind utilities are written inline; keep shared theme tokens in `app/globals.css`.

## Testing Guidelines
No automated test runner or coverage target is configured yet. Until one is added, every change should pass `npm run lint` and a manual smoke test of `/login`, session redirects, `/admin/form`, and `/api/health/database`. If you add tests, prefer `*.test.ts` or `*.test.tsx` names and colocate them with the feature they cover.

## Commit & Pull Request Guidelines
The Git history is minimal, but the existing commit uses a short imperative subject. Follow that pattern, for example `Add admin logout action`. Keep commits focused on one logical change. Pull requests should include a clear summary, affected routes or modules, any `.env.local` changes, manual test notes, and screenshots for UI updates.

## Security & Configuration Tips
Keep secrets in `.env.local` only. Required values include `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, `AUTH_ADMIN_USERNAME`, `AUTH_ADMIN_EMAIL`, `AUTH_ADMIN_PASSWORD`, and `AUTH_SESSION_SECRET`. Never commit credentials or expose them from client components.
