# Data Model

Dokumentasi model Prisma untuk platform undangan digital. Field yang berupa array atau object relation Prisma adalah relation field dan tidak menjadi kolom fisik tersendiri di PostgreSQL.

## Model

### User

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key dengan `cuid()` |
| `email` | `String` | Ya | Email unik untuk login |
| `name` | `String?` | Tidak | Nama pemilik akun |
| `passwordHash` | `String?` | Tidak | Password yang sudah di-hash |
| `emailVerifiedAt` | `DateTime?` | Tidak | Waktu verifikasi email |
| `role` | `UserRole` | Ya | Role akun, default `USER` |
| `createdAt` | `DateTime` | Ya | Waktu pembuatan akun |
| `updatedAt` | `DateTime` | Ya | Waktu perubahan terakhir |
| `sessions` | `Session[]` | - | Relation ke sesi login; bukan kolom PostgreSQL |
| `emailVerificationTokens` | `EmailVerificationToken[]` | - | Relation token verifikasi; bukan kolom PostgreSQL |
| `passwordResetTokens` | `PasswordResetToken[]` | - | Relation token reset password; bukan kolom PostgreSQL |
| `subscriptions` | `Subscription[]` | - | Relation subscription akun |
| `paymentOrders` | `PaymentOrder[]` | - | Relation order pembayaran |
| `invitations` | `Invitation[]` | - | Relation undangan milik user |
| `wishes` | `Wish[]` | - | Relation ucapan yang dibuat user |
| `moderationActions` | `ModerationAction[]` | - | Relation aksi moderasi admin |
| `auditLogs` | `AuditLog[]` | - | Relation aktivitas audit |

### Session

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `userId` | `String` | Ya | Foreign key ke `User.id` |
| `tokenHash` | `String` | Ya | Hash token session, unik |
| `expiresAt` | `DateTime` | Ya | Waktu session kedaluwarsa |
| `createdAt` | `DateTime` | Ya | Waktu session dibuat |
| `user` | `User` | Ya | Relation ke pemilik session |

### EmailVerificationToken

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `userId` | `String` | Ya | Foreign key ke `User.id` |
| `tokenHash` | `String` | Ya | Hash token verifikasi, unik |
| `expiresAt` | `DateTime` | Ya | Masa berlaku token |
| `usedAt` | `DateTime?` | Tidak | Waktu token digunakan |
| `createdAt` | `DateTime` | Ya | Waktu token dibuat |
| `user` | `User` | Ya | Relation ke user |

### PasswordResetToken

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `userId` | `String` | Ya | Foreign key ke `User.id` |
| `tokenHash` | `String` | Ya | Hash token reset, unik |
| `expiresAt` | `DateTime` | Ya | Masa berlaku token |
| `usedAt` | `DateTime?` | Tidak | Waktu token digunakan |
| `createdAt` | `DateTime` | Ya | Waktu token dibuat |
| `user` | `User` | Ya | Relation ke user |

### Plan

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `name` | `String` | Ya | Nama paket |
| `description` | `String?` | Tidak | Deskripsi paket |
| `price` | `Decimal` | Ya | Harga paket |
| `currency` | `String` | Ya | Mata uang, default `IDR` |
| `interval` | `PlanInterval` | Ya | Periode paket |
| `maxActiveInvitations` | `Int` | Ya | Batas undangan aktif |
| `isActive` | `Boolean` | Ya | Status ketersediaan paket |
| `createdAt` | `DateTime` | Ya | Waktu dibuat |
| `updatedAt` | `DateTime` | Ya | Waktu diubah |
| `subscriptions` | `Subscription[]` | - | Relation subscription |
| `paymentOrders` | `PaymentOrder[]` | - | Relation order pembayaran |

### Subscription

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `userId` | `String` | Ya | Foreign key ke `User.id` |
| `planId` | `String` | Ya | Foreign key ke `Plan.id` |
| `status` | `SubscriptionStatus` | Ya | Status subscription |
| `startsAt` | `DateTime` | Ya | Awal masa aktif |
| `endsAt` | `DateTime?` | Tidak | Akhir masa aktif |
| `midtransReference` | `String?` | Tidak | Referensi dari Midtrans |
| `createdAt` | `DateTime` | Ya | Waktu dibuat |
| `updatedAt` | `DateTime` | Ya | Waktu diubah |
| `user` | `User` | Ya | Pemilik subscription |
| `plan` | `Plan` | Ya | Paket yang digunakan |
| `paymentOrders` | `PaymentOrder[]` | - | Order terkait subscription |

### PaymentOrder

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `orderId` | `String` | Ya | ID order unik |
| `userId` | `String` | Ya | Foreign key ke `User.id` |
| `planId` | `String` | Ya | Foreign key ke `Plan.id` |
| `subscriptionId` | `String?` | Tidak | Foreign key ke `Subscription.id` |
| `amount` | `Decimal` | Ya | Nominal pembayaran |
| `currency` | `String` | Ya | Mata uang, default `IDR` |
| `status` | `PaymentOrderStatus` | Ya | Status internal pembayaran |
| `midtransTransactionId` | `String?` | Tidak | ID transaksi Midtrans |
| `rawLastStatus` | `Json?` | Tidak | Status mentah terakhir dari provider |
| `paidAt` | `DateTime?` | Tidak | Waktu pembayaran berhasil |
| `createdAt` | `DateTime` | Ya | Waktu order dibuat |
| `updatedAt` | `DateTime` | Ya | Waktu order diubah |
| `user` | `User` | Ya | User pembeli |
| `plan` | `Plan` | Ya | Paket yang dibeli |
| `subscription` | `Subscription?` | Tidak | Subscription yang dihasilkan |
| `events` | `PaymentEvent[]` | - | Riwayat webhook/event pembayaran |

### PaymentEvent

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `paymentOrderId` | `String` | Ya | Foreign key ke `PaymentOrder.id` |
| `eventKey` | `String` | Ya | Kunci idempotensi event, unik |
| `providerStatus` | `String` | Ya | Status dari Midtrans |
| `internalStatus` | `PaymentOrderStatus` | Ya | Status yang dipetakan ke sistem |
| `payload` | `Json` | Ya | Payload webhook mentah |
| `processedAt` | `DateTime?` | Tidak | Waktu event diproses |
| `createdAt` | `DateTime` | Ya | Waktu event diterima |
| `paymentOrder` | `PaymentOrder` | Ya | Order terkait |

### Category

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `name` | `String` | Ya | Nama kategori |
| `slug` | `String` | Ya | Slug unik kategori |
| `description` | `String?` | Tidak | Deskripsi kategori |
| `sortOrder` | `Int` | Ya | Urutan tampil |
| `isArchived` | `Boolean` | Ya | Penanda kategori diarsipkan |
| `createdAt` | `DateTime` | Ya | Waktu dibuat |
| `updatedAt` | `DateTime` | Ya | Waktu diubah |
| `templates` | `Template[]` | - | Template dalam kategori |

### Template

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `categoryId` | `String` | Ya | Foreign key ke `Category.id` |
| `name` | `String` | Ya | Nama template |
| `slug` | `String` | Ya | Slug unik template |
| `thumbnailUrl` | `String?` | Tidak | URL thumbnail |
| `previewUrl` | `String?` | Tidak | URL preview |
| `status` | `TemplateStatus` | Ya | Status katalog template |
| `createdAt` | `DateTime` | Ya | Waktu dibuat |
| `updatedAt` | `DateTime` | Ya | Waktu diubah |
| `category` | `Category` | Ya | Kategori template |
| `versions` | `TemplateVersion[]` | - | Versi template |

### TemplateVersion

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `templateId` | `String` | Ya | Foreign key ke `Template.id` |
| `version` | `Int` | Ya | Nomor versi, unik per template |
| `contentSchema` | `Json` | Ya | Schema slot konten user |
| `previewContent` | `Json?` | Tidak | Isi contoh yang disimpan untuk preview template |
| `createdAt` | `DateTime` | Ya | Waktu versi dibuat |
| `template` | `Template` | Ya | Template induk |
| `themeConfig` | `ThemeConfig?` | Tidak | Konfigurasi visual yang dikunci |
| `invitations` | `Invitation[]` | - | Undangan yang memakai versi ini |

### ThemeConfig

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `templateVersionId` | `String` | Ya | Foreign key unik ke `TemplateVersion.id` |
| `config` | `Json` | Ya | Warna, font, token visual, dan aturan tema |
| `createdAt` | `DateTime` | Ya | Waktu dibuat |
| `updatedAt` | `DateTime` | Ya | Waktu diubah |
| `templateVersion` | `TemplateVersion` | Ya | Versi template terkait |

### Invitation

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `ownerId` | `String` | Ya | Foreign key ke `User.id` |
| `templateVersionId` | `String` | Ya | Foreign key ke `TemplateVersion.id` |
| `title` | `String?` | Tidak | Judul internal undangan |
| `status` | `InvitationStatus` | Ya | Status draft/publish |
| `publishedAt` | `DateTime?` | Tidak | Waktu publish |
| `unpublishedAt` | `DateTime?` | Tidak | Waktu unpublish terakhir |
| `createdAt` | `DateTime` | Ya | Waktu dibuat |
| `updatedAt` | `DateTime` | Ya | Waktu diubah |
| `owner` | `User` | Ya | Pemilik undangan |
| `templateVersion` | `TemplateVersion` | Ya | Snapshot versi template |
| `content` | `InvitationContent?` | Tidak | Konten dinamis undangan |
| `slugs` | `InvitationSlug[]` | - | Riwayat atau alias slug |
| `assets` | `InvitationAsset[]` | - | Foto dan aset undangan |
| `wishes` | `Wish[]` | - | Ucapan tamu |

### InvitationContent

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `invitationId` | `String` | Ya | Foreign key unik ke `Invitation.id` |
| `content` | `Json` | Ya | Nama pasangan, acara, galeri, love story, hadiah, dan lain-lain |
| `schemaVersion` | `Int` | Ya | Versi schema konten |
| `createdAt` | `DateTime` | Ya | Waktu dibuat |
| `updatedAt` | `DateTime` | Ya | Waktu diubah |
| `invitation` | `Invitation` | Ya | Undangan terkait |

### InvitationSlug

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `invitationId` | `String` | Ya | Foreign key ke `Invitation.id` |
| `slug` | `String` | Ya | Slug publik unik dan case-insensitive secara aplikasi |
| `isPrimary` | `Boolean` | Ya | Penanda slug utama |
| `createdAt` | `DateTime` | Ya | Waktu slug dibuat |
| `invitation` | `Invitation` | Ya | Undangan terkait |

### InvitationAsset

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `invitationId` | `String` | Ya | Foreign key ke `Invitation.id` |
| `storagePath` | `String` | Ya | Path object di Supabase Storage |
| `publicUrl` | `String?` | Tidak | URL publik atau hasil signed URL |
| `mimeType` | `String` | Ya | Tipe file |
| `sizeBytes` | `Int` | Ya | Ukuran file dalam byte |
| `sortOrder` | `Int` | Ya | Urutan aset |
| `metadata` | `Json?` | Tidak | Metadata tambahan |
| `createdAt` | `DateTime` | Ya | Waktu upload |
| `invitation` | `Invitation` | Ya | Undangan terkait |

### Wish

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `invitationId` | `String` | Ya | Foreign key ke `Invitation.id` |
| `authorId` | `String?` | Tidak | User terkait bila tamu login |
| `guestName` | `String` | Ya | Nama tamu |
| `message` | `String` | Ya | Isi ucapan |
| `status` | `WishStatus` | Ya | Status moderasi, default `PENDING` |
| `ipHash` | `String?` | Tidak | Hash IP untuk abuse prevention |
| `userAgent` | `String?` | Tidak | Metadata request minimal |
| `createdAt` | `DateTime` | Ya | Waktu ucapan dibuat |
| `updatedAt` | `DateTime` | Ya | Waktu ucapan diubah |
| `invitation` | `Invitation` | Ya | Undangan terkait |
| `author` | `User?` | Tidak | User pengirim jika ada |
| `moderationActions` | `ModerationAction[]` | - | Riwayat moderasi |

### ModerationAction

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `wishId` | `String` | Ya | Foreign key ke `Wish.id` |
| `actorId` | `String` | Ya | Foreign key ke `User.id` sebagai moderator |
| `action` | `ModerationActionType` | Ya | Jenis tindakan moderasi |
| `note` | `String?` | Tidak | Catatan moderator |
| `createdAt` | `DateTime` | Ya | Waktu tindakan |
| `wish` | `Wish` | Ya | Ucapan yang dimoderasi |
| `actor` | `User` | Ya | Admin yang melakukan tindakan |

### AuditLog

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `id` | `String` | Ya | Primary key |
| `actorId` | `String?` | Tidak | Foreign key ke `User.id`; boleh kosong untuk system action |
| `action` | `String` | Ya | Nama tindakan |
| `targetType` | `String` | Ya | Jenis entity target |
| `targetId` | `String` | Ya | ID entity target |
| `result` | `Json?` | Tidak | Detail hasil atau metadata action |
| `createdAt` | `DateTime` | Ya | Waktu audit dibuat |
| `actor` | `User?` | Tidak | Actor terkait |

## Enum

| Enum | Nilai | Digunakan oleh |
|---|---|---|
| `UserRole` | `USER`, `CONTENT_ADMIN`, `OPERATIONS_ADMIN` | `User.role` |
| `PlanInterval` | `MONTHLY`, `YEARLY`, `ONE_TIME` | `Plan.interval` |
| `SubscriptionStatus` | `ACTIVE`, `PAST_DUE`, `EXPIRED`, `CANCELED` | `Subscription.status` |
| `PaymentOrderStatus` | `PENDING`, `PAID`, `FAILED`, `EXPIRED`, `REFUNDED` | `PaymentOrder.status`, `PaymentEvent.internalStatus` |
| `InvitationStatus` | `DRAFT`, `PUBLISHED`, `UNPUBLISHED`, `ARCHIVED` | `Invitation.status` |
| `TemplateStatus` | `DRAFT`, `PUBLISHED`, `ARCHIVED` | `Template.status` |
| `WishStatus` | `PENDING`, `APPROVED`, `REJECTED` | `Wish.status` |
| `ModerationActionType` | `APPROVE`, `REJECT`, `HIDE`, `RESTORE` | `ModerationAction.action` |

## Relasi Utama

| Relasi | Kardinalitas | Foreign key |
|---|---:|---|
| `User` → `Session` | 1:N | `Session.userId` |
| `User` → `Subscription` | 1:N | `Subscription.userId` |
| `User` → `Invitation` | 1:N | `Invitation.ownerId` |
| `Plan` → `Subscription` | 1:N | `Subscription.planId` |
| `Plan` → `PaymentOrder` | 1:N | `PaymentOrder.planId` |
| `PaymentOrder` → `PaymentEvent` | 1:N | `PaymentEvent.paymentOrderId` |
| `Category` → `Template` | 1:N | `Template.categoryId` |
| `Template` → `TemplateVersion` | 1:N | `TemplateVersion.templateId` |
| `TemplateVersion` → `ThemeConfig` | 1:1 | `ThemeConfig.templateVersionId` |
| `TemplateVersion` → `Invitation` | 1:N | `Invitation.templateVersionId` |
| `Invitation` → `InvitationContent` | 1:1 | `InvitationContent.invitationId` |
| `Invitation` → `InvitationSlug` | 1:N | `InvitationSlug.invitationId` |
| `Invitation` → `InvitationAsset` | 1:N | `InvitationAsset.invitationId` |
| `Invitation` → `Wish` | 1:N | `Wish.invitationId` |
| `Wish` → `ModerationAction` | 1:N | `ModerationAction.wishId` |
| `User` → `ModerationAction` | 1:N | `ModerationAction.actorId` |
| `User` → `AuditLog` | 1:N | `AuditLog.actorId` |

