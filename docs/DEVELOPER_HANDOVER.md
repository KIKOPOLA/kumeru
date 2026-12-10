# Developer Handover — KUMERU

## 1. Kondisi Terakhir Proyek

Seluruh kode aplikasi web **KUMERU** beserta koneksi database **PostgreSQL 18 lokal** (`kumeru`), migrasi Prisma (`20261210011244_init`), seed idempotent (2 akun demo + 6 kategori + 5 event dummy), 5 poster lokal 4:5, suite pengujian Vitest, konfigurasi ESLint/Next.js 16, dan dokumentasi lengkap **sudah 100% selesai dibangun dan terverifikasi**.

## 2. Status Fitur

- [x] Konversi penuh ke **JavaScript** (tanpa file `.ts`/`.tsx` di proyek).
- [x] Halaman Publik: Beranda (`/`), Jelajahi Event (`/events`), Detail Event (`/events/[slug]`), Masuk (`/login`), Daftar (`/register`).
- [x] Halaman User: Dashboard (`/dashboard`), Bookmark Saya (`/bookmarks`), Pengaturan Profil (`/profile`).
- [x] Halaman Admin: Ringkasan Statistik (`/admin`), Kelola Event (`/admin/events`), Buat Event (`/admin/events/new`), Edit Event (`/admin/events/[id]/edit`), Kelola Kategori (`/admin/categories`), Data Pengguna (`/admin/users`).
- [x] 5 Poster Event 4:5 (`1200x1500` JPG) tersimpan di `public/image/event/` dan menggunakan logo asli `public/image/logo/logo kumeru.png`.
- [x] `npm test` (16/16 test PASS), `npm run lint` (0 error, 0 warning), dan `npm run build` terverifikasi.
- [x] Eksekusi `npm run db:migrate` (`20261210011244_init`) & `npm run db:seed` (diuji 2x idempotent) ke PostgreSQL 18 lokal terverifikasi.

## 3. File Penting yang Perlu Diketahui

- `prisma/schema.prisma` & `prisma/seed.js` — Definisi model database dan data awal (2 akun demo + 5 event dummy).
- `src/lib/db.js` — Koneksi Prisma 7 (`@prisma/adapter-pg`) beserta helper `isDatabaseUnavailable`.
- `src/lib/session.js` & `src/lib/auth.js` — Enkripsi cookie sesi `iron-session` dan Data Access Layer (`requireUser`, `requireAdmin`, `assertUser`, `assertAdmin`).
- `src/utils/validation.js` — Seluruh aturan validasi server Zod (harga `FREE`/`PAID`, jadwal WIB, format slug, anti-XSS URL, anti-open-redirect).
- `src/services/*` — Logika bisnis terpusat untuk event, kategori, bookmark, user, dan unggah poster.

## 4. Kendala Lingkungan & Catatan Teknis

1. **Node v25.0.0 di Windows:** Mesin lokal menjalankan Node v25.0.0. Pada `next.config.mjs` telah diaktifkan `experimental.turbopackPluginRuntimeStrategy: "forceWorkerThreads"` serta `turbopack.root` agar loader `@tailwindcss/turbopack` tidak terblokir port loopback TCP Windows dan tidak terpengaruh `package-lock.json` di folder induk `C:\laragon\www`.
2. **PowerShell ExecutionPolicy:** Bila perintah `npm` diblokir oleh kebijakan skrip PowerShell, gunakan `npm.cmd` (contoh: `npm.cmd run dev`) atau jalankan lewat Git Bash / Command Prompt.
3. **Audit Dependency Dev:** `npm audit --omit=dev` bersih (**0 vulnerability** pada dependency production). Peringatan `npm audit` pada devDependency berasal dari paket `effect` di dalam CLI `prisma@7.10.1` (hanya dipakai saat menjalankan CLI migrasi di lokal, tidak ikut dibundel ke server production).

## 5. Langkah Melanjutkan Pekerjaan (Menghubungkan Database)

1. Buka `.env.local` (sudah dibuatkan `SESSION_SECRET` acak 64 karakter hex) dan ganti `CHANGE_ME` pada `DATABASE_URL` dengan password PostgreSQL 18 lokal Anda:
   ```env
   DATABASE_URL="postgresql://postgres:PASSWORD_ANDA@localhost:5432/kumeru?schema=public"
   ```
2. Jalankan migrasi dan seed:
   ```bash
   npm.cmd run db:migrate -- --name init
   npm.cmd run db:seed
   ```
3. Jalankan aplikasi:
   ```bash
   npm.cmd run dev
   ```
4. Uji login menggunakan `admin@kumeru.test` (`Admin123!`) dan `user@kumeru.test` (`User123!`), lalu centang item migrasi pada `docs/DEVELOPMENT_ROADMAP.md` dan `docs/TESTING_DOCUMENTATION.md`.
