# Issue #8 — Audit, Keamanan, dan Production Readiness

## Status

Planned

## Tujuan

Menyiapkan kontrol keamanan, auditability, observability, dan quality gates yang dibutuhkan sebelum MVP dirilis ke production.

## Acceptance Criteria

- [ ] Endpoint authenticated dan admin menerapkan authorization server-side serta least privilege.
- [ ] Rate limiting diterapkan pada auth, reset password, webhook, upload, publish, dan Wall of Wishes.
- [ ] Audit log mencatat actor, action, target, timestamp, dan hasil untuk tindakan sensitif.
- [ ] Structured logs, metrics, error tracking, dan alerting tersedia untuk alur kritis.
- [ ] Security test mencakup authorization bypass, XSS, upload abuse, rate limiting, dan secret exposure.
- [ ] E2E test mencakup sign up → verify → checkout → create → edit → publish → public page → wish moderation.
- [ ] Backup/restore test, payment reconciliation runbook, retention policy, dan incident response procedure terdokumentasi.
- [ ] Production readiness gate mencatat hasil usability test dan responsive visual regression.

## Blocked By

- Issue #1 — Autentikasi Pengguna
- Issue #2 — Katalog Kategori dan Template
- Issue #3 — Subscription dan Pembayaran Midtrans
- Issue #4 — Pembuatan dan Editing Undangan
- Issue #5 — Preview dan Theme Lock Template
- Issue #6 — Publikasi dan Halaman Undangan Publik
- Issue #7 — Wall of Wishes dan Moderasi
