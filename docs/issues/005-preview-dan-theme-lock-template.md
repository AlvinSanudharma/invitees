# Issue #5 — Preview dan Theme Lock Template

## Status

Planned

## Tujuan

Memungkinkan pengguna melihat preview undangan dengan tampilan template yang dipilih, sementara konfigurasi visual tetap dikendalikan oleh template dan admin.

## Acceptance Criteria

- [ ] Preview merender konten draft menggunakan `themeConfig` template.
- [ ] API user tidak menyediakan mutation untuk `themeConfig`, warna, token visual, atau font theme.
- [ ] Konten user hanya mengisi slot yang diizinkan oleh schema template.
- [ ] Server-side authorization mencegah bypass theme lock melalui request langsung.
- [ ] Template version atau snapshot menjaga konsistensi tampilan undangan existing.
- [ ] Test mencakup penguncian `themeConfig` dan validasi content schema.

## Blocked By

- Issue #2 — Katalog Kategori dan Template
- Issue #4 — Pembuatan dan Editing Undangan
