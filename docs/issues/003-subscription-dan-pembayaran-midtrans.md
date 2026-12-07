# Issue #3 — Subscription dan Pembayaran Midtrans

## Status

Planned

## Tujuan

Memungkinkan pengguna memilih paket, menyelesaikan pembayaran melalui Midtrans Snap, dan memperoleh entitlement subscription setelah pembayaran tervalidasi.

## Acceptance Criteria

- [ ] Pengguna dapat melihat paket, harga, periode, dan limit undangan aktif.
- [ ] Checkout membuat `orderId` unik dengan metadata user dan plan.
- [ ] Entitlement hanya aktif berdasarkan webhook atau status server-to-server tervalidasi.
- [ ] Webhook idempotent dan mencatat status mentah serta status internal.
- [ ] Status paid, pending, expired, failed, dan refunded ditangani.
- [ ] Pembuatan atau publikasi ditolak ketika limit undangan aktif tercapai.
- [ ] Pengguna mendapat pesan dan CTA upgrade yang jelas.
- [ ] Credential Midtrans tidak dikirim ke client.
- [ ] Integration test mencakup duplicate delivery, out-of-order event, invalid signature, dan pending-to-paid.

## Blocked By

- Issue #1 — Autentikasi Pengguna
