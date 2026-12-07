# PRD — Platform Self-Service Undangan Digital Pernikahan Indonesia

**Status:** Draft v0.2  
**Tanggal:** 23 Oktober 2026  
**Pemilik produk:** TBD  
**Target rilis:** TBD  
**Tech stack:** Next.js App Router untuk frontend dan API, PostgreSQL sebagai database relasional, Prisma sebagai ORM, dan Supabase Storage sebagai object storage.  
**Budget dan deadline:** TBD

### Riwayat Versi

| Versi | Tanggal | Perubahan |
|---|---|---|
| v0.2 | 23 Oktober 2026 | Menambahkan tech stack Next.js App Router, Next.js Route Handlers, PostgreSQL, Prisma, dan Supabase Storage; memperbarui arsitektur serta integration points. |
| v0.1 | 23 Oktober 2026 | Draft awal PRD: scope produk, user stories, acceptance criteria, arsitektur referensi, roadmap, dan risiko. |

## 1. Executive Summary

### Problem Statement

Pasangan yang ingin menerbitkan undangan digital sering bergantung pada vendor yang alurnya sulit dipahami, membutuhkan komunikasi manual, dan memperlambat proses booking maupun perubahan konten. Mereka membutuhkan cara mandiri untuk memilih desain, mengisi data acara, membayar, lalu menerbitkan undangan publik.

### Proposed Solution

Membangun platform self-service untuk pasar Indonesia yang memungkinkan pengguna membuat akun, memilih template berdasarkan kategori, mengisi dan mengedit konten undangan, membayar paket melalui Midtrans Snap, serta menerbitkan undangan pada slug publik. Setiap template memiliki `themeConfig` terkurasi yang mengendalikan warna dan tampilan visual, dan tidak dapat di-override oleh end user.

### Success Criteria

- Jumlah undangan unik yang berhasil berstatus **Published** menjadi KPI utama; target numeriknya **TBD** setelah baseline dan kapasitas operasional ditetapkan.
- ≥95% pengguna yang memulai wizard pembuatan undangan dapat menyelesaikan draft tanpa bantuan manual.
- ≥98% pembayaran yang menerima status sukses dari Midtrans menghasilkan akses paket yang benar dan dapat diaudit.
- ≥99,5% request ke slug undangan yang sudah published mengembalikan halaman yang benar selama jam operasional bulanan.
- ≥90% pengguna baru dapat menerbitkan undangan pertama dalam ≤15 menit setelah verifikasi email, berdasarkan usability test.

## 2. User Experience & Functionality

### User Personas

- **Pasangan/calon pengantin:** membuat dan menerbitkan undangan sendiri dengan waktu dan pengetahuan teknis terbatas.
- **Admin konten:** mengelola katalog kategori dan template tanpa mengubah undangan pengguna secara langsung.
- **Admin operasional/support:** memantau pembayaran, status subscription, penerbitan, dan masalah pengguna.
- **Tamu undangan:** membuka slug publik melalui desktop atau perangkat mobile, membaca detail acara, serta mengirim ucapan.

### User Stories

#### A. Akun dan akses

- **Story:** As a calon pengantin, I want to sign up dan memverifikasi email so that akun saya aman dan dapat digunakan untuk mengelola undangan.
- **Story:** As a calon pengantin, I want to sign in dan reset password so that saya dapat memulihkan akses tanpa bantuan admin.

**Acceptance Criteria**

- Sign up menerima email dan password sesuai kebijakan keamanan yang ditetapkan; email duplikat ditolak dengan pesan yang dapat dipahami.
- Sistem mengirim email verifikasi; akun belum terverifikasi tidak dapat menerbitkan undangan.
- Sign in berhasil untuk kredensial valid dan gagal secara aman untuk kredensial invalid.
- Forgot password memakai token sekali pakai yang memiliki masa berlaku dan tidak mengekspos apakah email terdaftar.
- Session pengguna diakhiri saat sign out dan endpoint terlindungi menolak akses tanpa session valid.

#### B. Katalog dan subscription

- **Story:** As a calon pengantin, I want to melihat katalog template berdasarkan kategori so that saya dapat memilih gaya undangan yang sesuai.
- **Story:** As a calon pengantin, I want to membeli subscription melalui Midtrans Snap so that saya memperoleh kapasitas undangan sesuai paket.

**Acceptance Criteria**

- Katalog menampilkan template published dengan nama, thumbnail, kategori, dan preview yang dapat dibuka.
- Pengguna dapat melihat paket subscription, harga, periode, dan jumlah maksimum undangan aktif.
- Checkout membuat order dengan `orderId` unik dan metadata user serta plan.
- Akses subscription hanya diaktifkan berdasarkan webhook/status server-to-server yang tervalidasi; redirect browser tidak menjadi sumber kebenaran pembayaran.
- Webhook Midtrans idempotent, mencatat status mentah dan status internal, serta menangani status sukses, pending, expired, dan gagal.
- Sistem menolak pembuatan/publikasi ketika jumlah undangan aktif telah mencapai limit paket, dengan pesan dan CTA upgrade yang jelas.

#### C. Pembuatan, editing, dan publikasi

- **Story:** As a calon pengantin, I want to membuat undangan dari template so that saya bisa memulai dari desain siap pakai.
- **Story:** As a calon pengantin, I want to mengisi dan mengedit konten acara so that informasi undangan akurat.
- **Story:** As a calon pengantin, I want to menerbitkan undangan pada slug publik so that tamu dapat mengaksesnya melalui URL.

**Acceptance Criteria**

- Pengguna dapat memilih template yang tersedia dan membuat draft undangan terpisah.
- Form mendukung nama pasangan, detail akad, detail resepsi, galeri foto, love story, rekening/hadiah digital, dan countdown tanggal acara.
- Detail akad dan resepsi dapat diaktifkan/nonaktifkan secara terpisah; tanggal, waktu, zona waktu, lokasi, dan link peta divalidasi.
- Draft tersimpan tanpa menghapus data sebelumnya ketika validasi form gagal.
- Slug publik unik, dinormalisasi, tidak case-sensitive, dan tidak mengambil reserved words; perubahan slug setelah published mengikuti kebijakan redirect/compatibility yang ditetapkan sebelum MVP.
- Preview menggunakan `themeConfig` milik template yang dipilih.
- Saat publish, sistem memvalidasi field wajib, status pembayaran/subscription, dan limit undangan aktif.
- Pengguna dapat unpublish sesuai kebijakan produk; status dan timestamp publish tercatat.
- **End user tidak dapat mengubah `themeConfig`, termasuk warna, token visual, font theme, atau aturan styling yang disediakan template.** Field konten pengguna hanya mengisi slot data yang diizinkan schema template.

#### D. Halaman publik dan Wall of Wishes

- **Story:** As a tamu, I want to membuka undangan dari slug publik so that saya dapat mengetahui detail pernikahan.
- **Story:** As a tamu, I want to mengirim ucapan so that saya dapat menyampaikan doa kepada pasangan.

**Acceptance Criteria**

- Halaman published dapat diakses tanpa login pada desktop dan viewport mobile umum, dengan layout responsif.
- Halaman menampilkan nama pasangan, hero template, countdown, akad, resepsi, galeri, love story, hadiah digital, dan informasi lokasi jika diaktifkan.
- Countdown menghitung terhadap tanggal/waktu acara dan timezone yang disimpan; setelah waktu acara lewat, UI menampilkan state yang ditentukan produk.
- Wall of Wishes menerima nama tamu, isi ucapan, dan metadata minimal yang diperlukan; validasi panjang dan sanitasi output diterapkan.
- Ucapan baru memiliki status moderasi; default MVP adalah tidak langsung tampil sebelum disetujui admin, kecuali keputusan produk diubah.
- Halaman publik tidak membocorkan data akun, data pembayaran, atau field internal yang tidak dipetakan ke public schema.

#### E. Admin template dan kategori

- **Story:** As an admin konten, I want to CRUD kategori dan template so that katalog dapat dipelihara tanpa perubahan kode untuk setiap konten.

**Acceptance Criteria**

- Admin dapat membuat, membaca, mengubah, mengarsipkan, dan mengurutkan kategori.
- Admin dapat membuat dan mengubah template dengan nama, thumbnail, kategori, status draft/published/archived, content schema, dan `themeConfig`.
- Admin dapat melihat preview sebelum template dipublish.
- Template yang dipakai undangan existing tidak berubah retroaktif ketika admin memperbarui versi template; implementasi minimal menggunakan snapshot/versioning yang disepakati sebelum development.
- Admin action memiliki audit log actor, action, target, timestamp, dan hasil.
- Hak akses admin terpisah dari role user biasa; endpoint admin tidak hanya dilindungi oleh pemeriksaan UI.

### Non-Goals

- Marketplace vendor atau jasa desain custom dan komunikasi vendor-pasangan.
- RSVP kompleks, seating chart, livestream, gift registry fisik, atau integrasi kalender pada MVP.
- Aplikasi native iOS/Android; MVP berfokus pada web responsif.
- End-user theme editor atau penggantian warna/font di luar `themeConfig` template.
- Moderasi otomatis berbasis AI pada MVP.
- Multi-language selain Bahasa Indonesia pada MVP.
- Pengelolaan fulfillment hadiah fisik atau settlement dana hadiah.

## 3. AI System Requirements (If Applicable)

### Tool Requirements

Tidak ada fitur AI yang termasuk scope MVP. Sistem membutuhkan email delivery, object storage/CDN untuk foto, payment gateway Midtrans Snap, database aplikasi, dan observability stack; pilihan vendor selain Midtrans adalah **TBD**.

### Evaluation Strategy

Evaluasi AI tidak berlaku untuk MVP. Jika fitur AI seperti penulisan love story atau moderasi otomatis ditambahkan, fitur tersebut memerlukan evaluasi terpisah untuk kualitas Bahasa Indonesia, false positive/negative moderasi, privasi data, dan fallback manual sebelum production.

## 4. Technical Specifications

### Architecture Overview

#### Technology Stack

- **Frontend:** Next.js dengan App Router dan React Server Components bila sesuai; Client Components hanya digunakan untuk interaksi yang membutuhkan browser state.
- **Backend/API:** Next.js API melalui Route Handlers pada App Router untuk endpoint authenticated, admin, public, upload, dan webhook Midtrans.
- **Database:** PostgreSQL sebagai sumber kebenaran data transaksional.
- **ORM:** Prisma untuk schema, migration, type-safe query, dan transaction handling terhadap PostgreSQL.
- **File storage:** Supabase Storage untuk foto galeri dan aset template, dengan bucket/access policy serta signed URL sesuai kebutuhan.
- **Payment:** Midtrans Snap.
- **Deployment/hosting, email provider, auth/session library, CDN, dan observability tooling:** TBD.

Arsitektur aplikasi: Next.js App Router menangani halaman dashboard/admin dan public renderer; Next.js Route Handlers menyediakan API; Prisma mengakses PostgreSQL; Supabase Storage menyimpan foto dan aset; public rendering layer dapat memakai caching/CDN sesuai kebutuhan deployment. Auth service menangani credential, verification, reset, dan session. Billing service membuat order Midtrans, menerima webhook tervalidasi, lalu memperbarui entitlement subscription secara idempotent. Admin service mengelola kategori, template, versi schema, `themeConfig`, dan audit log.

Alur utama:

1. User sign up → verifikasi email → sign in.
2. User memilih paket → checkout Midtrans Snap → webhook tervalidasi → entitlement aktif.
3. User memilih template → membuat draft → mengisi content schema → autosave/manual save.
4. User preview → validasi → publish → slug publik menjadi resolver ke versi undangan yang aktif.
5. Tamu membuka slug → public renderer mengambil public-safe data → tamu mengirim ucapan → moderation queue.

Model domain minimum:

- `User`, `Session`, `EmailVerificationToken`, `PasswordResetToken`
- `Plan`, `Subscription`, `PaymentOrder`, `PaymentEvent`
- `Category`, `Template`, `TemplateVersion`, `ThemeConfig`
- `Invitation`, `InvitationContent`, `InvitationSlug`, `InvitationAsset`
- `Wish`, `ModerationAction`, `AuditLog`

Kontrak penting:

- `themeConfig` disimpan sebagai konfigurasi yang dikelola template/admin dan diterapkan renderer; API user tidak menyediakan mutation untuk field tersebut.
- `InvitationContent` tervalidasi dengan schema versi template agar konten user tetap kompatibel.
- Status invitation minimal: `draft`, `published`, `unpublished`, `archived`.
- Status payment internal minimal: `pending`, `paid`, `failed`, `expired`, `refunded`.

### Integration Points

- **Midtrans Snap:** create transaction, client checkout, server-side status verification, webhook notification, idempotency, dan reconciliation job. Credential disimpan sebagai secret dan tidak dikirim ke client.
- **Email provider:** verification email, password reset, dan email transaksi; provider dan SLA **TBD**.
- **Supabase Storage:** upload foto dengan signed URL atau server-mediated upload, content-type/size validation, image optimization, bucket policy, dan access policy. Metadata aset disimpan di PostgreSQL melalui Prisma.
- **Maps/link lokasi:** MVP menyimpan link peta yang diberikan user; integrasi API peta **TBD**.
- **Observability:** structured logs, metrics untuk publish/payment/public errors, error tracking, dan alerting; tooling **TBD**.

### Security & Privacy

- Password di-hash dengan algoritma password hashing modern; password tidak pernah disimpan plaintext atau dicatat di log.
- Semua endpoint authenticated/admin memakai authorization server-side, dengan rate limiting untuk auth, reset password, webhook, upload, dan Wall of Wishes.
- Webhook payment diverifikasi menggunakan mekanisme resmi Midtrans, dilindungi dari replay, dan diproses idempotent.
- Input user, nama tamu, ucapan, metadata upload, dan URL publik disanitasi untuk mencegah XSS, injection, malicious upload, dan abuse.
- Foto dan data undangan memiliki ownership check; public renderer hanya mengekspos public schema.
- Data pribadi dikumpulkan sesuai kebutuhan, memiliki retention/deletion policy, dan penanganan permintaan subjek data perlu diselaraskan dengan UU PDP melalui review legal **TBD**.
- Admin menggunakan least privilege, MFA disarankan sebelum production, serta semua perubahan sensitif diaudit.
- Backup terenkripsi, restore drill, secret rotation, dan incident response procedure wajib ditentukan sebelum production.

### Testing & Quality Gates

- Unit test untuk entitlement/limit, slug normalization, schema validation, countdown timezone, dan theme lock.
- Integration test untuk Midtrans webhook: duplicate delivery, out-of-order event, invalid signature, pending-to-paid, failed/expired.
- E2E test untuk sign up → verify → checkout → create → edit → publish → public page → wish moderation.
- Security test untuk authorization bypass, XSS di konten/ucapan, upload abuse, rate limiting, dan secret exposure.
- Responsive visual regression untuk template pada desktop dan mobile viewport.
- Production readiness gate: error budget, backup restore test, monitoring dashboard, runbook payment reconciliation, dan hasil usability test.

## 5. Risks & Roadmap

### Phased Rollout

#### MVP

- Email/password auth, verifikasi email, forgot password.
- Paket subscription dengan limit undangan aktif dan Midtrans Snap.
- Katalog kategori/template, template versioning minimum, create/edit/preview/publish.
- Detail akad dan resepsi, galeri, love story, hadiah digital, countdown.
- Slug publik responsif.
- Wall of Wishes dengan moderation admin dasar.
- Admin CRUD kategori/template dan audit log minimum.
- `themeConfig` locked dan server-side authorization.

#### v1.1

- Autosave dan draft recovery.
- Pengelolaan slug/redirect yang lebih lengkap.
- Dashboard metrik undangan, payment reconciliation, resend email, dan support tools.
- Moderation queue yang lebih kaya, search/filter admin, serta performance optimization/CDN.
- Usability improvements berdasarkan funnel drop-off dan feedback pengguna.

#### v2.0

- RSVP dan attendance management.
- Integrasi kalender, guestbook yang lebih kaya, custom domain, dan fitur kolaborasi pasangan.
- Paket bisnis/agency jika demand tervalidasi.
- Eksperimen fitur AI untuk drafting love story atau moderasi, hanya setelah privacy dan evaluation plan disetujui.

### Technical Risks

- **Ketergantungan payment gateway:** webhook terlambat atau gagal dapat membuat entitlement tidak sinkron. Mitigasi: idempotency, reconciliation job, status verification, dan support override berbasis audit.
- **Template breaking changes:** perubahan schema/theme dapat merusak undangan existing. Mitigasi: immutable template version untuk invitation dan migration test.
- **Abuse pada halaman publik/ucapan:** spam, XSS, atau traffic burst. Mitigasi: sanitasi, moderation, rate limit, caching/CDN, dan abuse monitoring.
- **Biaya storage foto:** upload resolusi besar dapat meningkatkan biaya. Mitigasi: batas ukuran, kompresi, resize, lifecycle policy, dan metering per akun.
- **Kebingungan subscription dan limit:** pengguna dapat gagal publish karena entitlement tidak jelas. Mitigasi: tampilkan usage/limit secara konsisten, preflight validation, dan pesan recovery.
- **Kualitas mobile dan performa template:** aset visual berat dapat memperlambat halaman publik. Mitigasi: image optimization, lazy loading, performance budget, dan real-device testing.
- **Kepatuhan data pribadi:** undangan memuat data pasangan/tamu. Mitigasi: data minimization, retention policy, access control, encryption, dan legal review sebelum launch.

### Open Decisions / TBD

- Nama produk, positioning, pricing, periode subscription, dan mata uang/tax treatment.
- Target numerik KPI publikasi, SLA support, serta target traffic dan concurrency.
- Auth/session library, email provider, CDN, observability, hosting/deployment, dan environment management.
- Apakah subscription bersifat recurring atau one-time per paket, serta kebijakan refund/chargeback.
- Kebijakan unpublish, delete, slug change, data retention, dan ownership saat subscription expired.
- Format template: JSON/schema system, batasan HTML/CSS, sanitasi, dan mekanisme versioning.
- Approval policy Wall of Wishes: pre-moderation versus post-moderation.

