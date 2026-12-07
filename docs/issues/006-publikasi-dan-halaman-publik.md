# Issue #6 — Publikasi dan Halaman Undangan Publik

## Status

Planned

## Tujuan

Memungkinkan pengguna menerbitkan undangan dengan slug publik unik dan memungkinkan tamu mengakses halaman undangan tanpa login.

## Acceptance Criteria

- [ ] Publish memvalidasi field wajib, subscription, dan limit undangan aktif.
- [ ] Slug unik, dinormalisasi, case-insensitive, dan menolak reserved words.
- [ ] Status invitation dan timestamp publish tercatat.
- [ ] Unpublish mengikuti kebijakan produk dan mencatat status perubahan.
- [ ] Halaman published dapat dibuka pada desktop dan viewport mobile umum.
- [ ] Halaman menampilkan section yang diaktifkan: pasangan, hero, countdown, akad, resepsi, galeri, love story, hadiah, dan lokasi.
- [ ] Countdown menggunakan timezone tersimpan dan memiliki state setelah acara berlalu.
- [ ] Public renderer hanya mengekspos public-safe schema.
- [ ] Data akun dan pembayaran tidak bocor ke halaman publik.

## Blocked By

- Issue #4 — Pembuatan dan Editing Undangan
- Issue #5 — Preview dan Theme Lock Template
