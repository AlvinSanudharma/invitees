# Invitees

Platform self-service undangan digital pernikahan Indonesia.

## Prerequisites

- Node.js 22 LTS
- npm
- PostgreSQL lokal yang berjalan
- Project Supabase dengan akses Storage

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and isi connection string PostgreSQL serta credential Supabase.

3. Generate Prisma Client and run the initial migration:

   ```bash
   npm run prisma:generate
   npm run prisma:migrate -- --name init
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Verify dependencies through `http://localhost:3000/api/health`.

## Verification commands

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

The CI workflow runs install, lint, type-check, and test. The build remains available as a local verification command until the application has a deployment-specific build configuration.
