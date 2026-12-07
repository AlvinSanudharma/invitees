# Issue #7 — Wall of Wishes dan Moderasi

## Status

Planned

## Tujuan

Memungkinkan tamu mengirim ucapan pada undangan published dan admin memoderasi ucapan sebelum ditampilkan.

## Acceptance Criteria

- [ ] Form menerima nama tamu dan isi ucapan dengan validasi panjang.
- [ ] Input dan output ucapan disanitasi untuk mencegah XSS dan injection.
- [ ] Ucapan baru masuk moderation queue.
- [ ] Ucapan tidak langsung tampil sebelum disetujui admin pada MVP.
- [ ] Admin dapat menyetujui atau menolak ucapan.
- [ ] Tindakan moderasi tercatat.
- [ ] Endpoint menerapkan rate limiting.
- [ ] Halaman publik hanya menampilkan ucapan approved.
- [ ] Test mencakup validasi, sanitasi, rate limiting, dan alur moderasi.

## Blocked By

- Issue #6 — Publikasi dan Halaman Undangan Publik
