# Issue #9 — Bootstrap dan Setup Project

## Status

Implemented

## Tujuan

Menyiapkan fondasi project Invitees agar pengembangan fitur MVP dapat dilakukan secara konsisten dan dapat diverifikasi sejak awal.

## Stack

- Next.js App Router dengan TypeScript
- Node.js 22 LTS
- npm
- PostgreSQL dengan Prisma
- Supabase Storage client
- Vitest
- GitHub Actions

## Implementasi

- Struktur aplikasi Next.js dasar tersedia.
- Environment variables terdokumentasi melalui `.env.example`.
- Prisma dan PostgreSQL dikonfigurasi dengan migration awal.
- Supabase server client dan health check tersedia.
- ESLint, type-checking, testing, dan production build tersedia melalui npm scripts.
- CI menjalankan install, lint, type-check, dan test.
- README mendokumentasikan setup lokal dan perintah verifikasi.

## Health Check

Endpoint berikut memeriksa status aplikasi dan dependency utama:

```text
GET /api/health
```

Response berstatus `200` ketika database dan Supabase tersedia. Jika salah satu dependency gagal diperiksa, endpoint mengembalikan status `503` dengan status `degraded` tanpa membocorkan credential.

## Verifikasi

```bash
npm run lint
npm run typecheck
npm test
npm run prisma:validate
npm run build
```

Migration PostgreSQL dapat dijalankan setelah database lokal dan environment variables tersedia:

```bash
npm run prisma:generate
npm run prisma:migrate -- --name init
```

## Catatan

- PostgreSQL dikelola secara manual pada environment developer; Docker Compose belum digunakan.
- Supabase client disiapkan untuk kebutuhan storage berikutnya, tetapi fitur upload end-to-end berada di issue fitur terpisah.
- CI belum menjalankan build sesuai keputusan scope bootstrap; build tetap diverifikasi melalui perintah lokal.
