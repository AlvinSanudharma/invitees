# Repository Guidelines

## Project Structure & Module Organization

- `src/app/` contains Next.js routes, layouts, pages, API handlers, and global styles.
- `src/components/` contains reusable React UI components; `src/lib/` contains environment, session, auth, Prisma, and Supabase helpers.
- Tests live beside the implementation as `*.test.ts` files (for example, `src/app/api/auth/sign-in/route.test.ts`).
- `prisma/` contains the schema and migrations. `templates/` contains HTML design references, while `docs/` contains the PRD, data model, and issue specifications.

## Build, Test, and Development Commands

Run `npm install` after cloning, copy `.env.example` to `.env`, and configure PostgreSQL and Supabase credentials.

- `npm run dev` starts the local Next.js development server.
- `npm run prisma:generate` regenerates the Prisma client; `npm run prisma:migrate -- --name <name>` creates/applies a development migration.
- `npm run lint` runs ESLint with the Next.js and TypeScript rules.
- `npm run typecheck` runs TypeScript without emitting files.
- `npm test` runs the Vitest suite once; `npm run test:watch` keeps Vitest in watch mode.
- `npm run build` verifies a production Next.js build; `npm start` serves that build.

Before opening a PR, run `npm run lint`, `npm run typecheck`, `npm test`, and, when relevant, `npm run build`.

## Coding Style & Naming Conventions

Use TypeScript and existing ESLint conventions with two-space indentation, semicolons, and double-quoted strings. Use PascalCase for React components, camelCase for functions and variables, kebab-case for route directories, and descriptive names for API handlers. Prefer the `@/` alias for imports from `src`. Keep server-only secrets and database access in `src/lib/`; never expose them to client components.

## Testing Guidelines

Vitest is configured for Node-based tests under `src/**/*.test.ts`. Name tests after the behavior or route they cover and include success, validation, authentication, and failure cases for API changes. Keep tests deterministic and avoid committing credentials or generated artifacts.

## Commit & Pull Request Guidelines

Use concise Conventional Commit-style messages, such as `feat: add protected routes`, `fix: handle invalid sign-in`, or `docs: update data model`. PRs should explain the user-visible or schema change, link the relevant issue or specification in `docs/`, list verification commands, and include screenshots for UI changes. Call out migration or environment-variable changes explicitly.

## Security & Configuration

Treat `.env` as local-only and update `.env.example` when adding required configuration. Review authentication, session, and route protection changes carefully; validate request input with the project’s existing Zod patterns and do not log passwords, tokens, or connection strings.
