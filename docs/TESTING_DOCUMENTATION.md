# Testing Documentation — KUMERU

## 1. Perangkat & Cara Menjalankan

- **Test Runner:** Vitest 5.1.2 (`vitest.config.mjs`)
- **Perintah:** `npm test` (`vitest run`)
- **Linter & Build Gate:** `npm run lint` (ESLint 10) dan `npm run build` (Next.js 16 Turbopack)

## 2. Daftar Test Case & Hasil Aktual

Seluruh hasil di bawah berasal dari eksekusi nyata `npm test` (**5 file test, 19 test case — seluruhnya PASS**):

| ID | File Test | Skenario yang Diuji | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| TC-01 | `tests/validation.test.js` | Registrasi user valid, normalisasi email huruf kecil, penolakan konfirmasi password berbeda & password lemah | Data bersih lolos; input lemah ditolak pesan error per field | Sesuai | PASS |
| TC-02 | `tests/validation.test.js` | Validasi login email & penolakan password kosong | Email ternormalisasi; password kosong ditolak | Sesuai | PASS |
| TC-03 | `tests/validation.test.js` | Aturan harga event `FREE` (`Rp0`) dan `PAID` (`> Rp0`, menolak `0` dan negatif, menerima format ribuan `75.000`) | `FREE` -> `0`; `PAID <= 0` ditolak; `75.000` -> `75000` | Sesuai | PASS |
| TC-04 | `tests/validation.test.js` | Aturan waktu selesai setelah waktu mulai, validasi karakter slug, & auto-slug dari judul | Jadwal terbalik & slug berspasi ditolak; slug kosong terisi otomatis | Sesuai | PASS |
| TC-05 | `tests/validation.test.js` | Pencegahan XSS pada `registrationUrl` (`javascript:alert(1)`) | Skema non-`http(s)` ditolak | Sesuai | PASS |
| TC-06 | `tests/validation.test.js` | Pencegahan Open Redirect pada parameter `next` login (`https://evil...`, `//evil...`, `/\evil...`) | Seluruh URL eksternal jatuh kembali ke `/dashboard` | Sesuai | PASS |
| TC-07 | `tests/validation.test.js` | Sanitasi query pencarian/filter tidak valid (`page=-99`, `type=INVALID`) | Fallback aman ke `page=1`, `sort=newest` | Sesuai | PASS |
| TC-08 | `tests/validation.test.js` | Validasi nama kategori & fungsi `slugify` | `Music & Entertainment` -> `music-entertainment`; nama 1 huruf ditolak | Sesuai | PASS |
| TC-09 | `tests/upload-security.test.js` | Deteksi magic-byte file gambar asli (JPG, PNG, WebP) vs file HTML/EXE yang menyamar sebagai `.jpg` | Hanya header biner gambar asli diterima; HTML/EXE mengembalikan `null` | Sesuai | PASS |
| TC-10 | `tests/upload-security.test.js` | Batas ukuran file poster maksimal 2 MB | File `> 2 MB` melempar `ServiceError` | Sesuai | PASS |
| TC-11 | `tests/auth-and-rbac.test.js` | Registrasi menyimpan hash `bcryptjs`, mengunci role `USER`, menolak email duplikat, & menolak password salah | Hash `$2b$/$2a$`, role `USER`, duplikat ditolak `409`, password salah `null` | Sesuai | PASS |
| TC-12 | `tests/auth-and-rbac.test.js` | Alur API `POST /api/auth/register` -> `POST /api/auth/logout` -> `POST /api/auth/login` (salah & benar) | Status `201` -> `200` (sesi kosong) -> `401` -> `200` (sesi aktif) | Sesuai | PASS |
| TC-13 | `tests/auth-and-rbac.test.js` | Proteksi endpoint Admin (`POST /api/categories`, `POST /api/events`) terhadap tamu & akun `USER` | Tamu ditolak `401`; akun `USER` ditolak `403 Forbidden` | Sesuai | PASS |
| TC-14 | `tests/events-and-bookmarks.test.js` | CRUD event, tolak slug duplikat, sembunyikan `DRAFT` dari publik, tampilkan `PUBLISHED` lampau berstatus `Ended` | `DRAFT` tidak muncul di list/detail publik; setelah `PUBLISHED` tampil; event lampau berstatus `Ended` | Sesuai | PASS |
| TC-15 | `tests/events-and-bookmarks.test.js` | Pencarian kata kunci, filter kategori + `PAID`, pengurutan `soonest`, & pagination (11 event -> 9 + 2) | Halaman 1 berisi 9 item, halaman 2 berisi 2 item; filter mengembalikan hasil tepat | Sesuai | PASS |
| TC-16 | `tests/events-and-bookmarks.test.js` | Bookmark idempotent anti-duplikasi, isolasi kepemilikan antar user (`user_A` vs `user_B`), & cascade saat event dihapus | Klik ganda tetap 1 bookmark; `user_B` tidak bisa melihat/menghapus milik `user_A`; hapus event membersihkan bookmark | Sesuai | PASS |
| TC-17 | `tests/auth-and-rbac.test.js` | Proteksi CSRF `assertSameOrigin` pada REST Route Handlers (`Origin` lintas domain & `Sec-Fetch-Site: cross-site`) | Request lintas situs ditolak `403`; request same-origin diterima `200` | Sesuai | PASS |
| TC-18 | `tests/categories-and-profile.test.js` | CRUD Kategori (create, blokir duplikat, update slug, blokir hapus saat dipakai event, hapus saat kosong) | Kategori terkelola penuh dan aman dari penghapusan saat masih dipakai | Sesuai | PASS |
| TC-19 | `tests/categories-and-profile.test.js` | Update nama profil & ubah password dengan verifikasi password lama | Password lama salah ditolak; password baru tersimpan ter-hash `bcryptjs` | Sesuai | PASS |

## 3. Temuan Bug & Perbaikan Selama Pengujian

1. **ESLint `react-hooks/error-boundaries` pada `src/app/(user)/profile/page.js`:**
   - *Masalah:* Mengembalikan elemen JSX langsung di dalam blok `try { ... } catch` memicu peringatan aturan React 19 error boundary.
   - *Perbaikan:* Memisahkan pengambilan data `await requireUser("/profile")` dari `return <ProfileSettingsForms user={user} />`.
2. **Next.js 16 `cacheComponents` Prerender Error pada `Footer` (`new Date()`):**
   - *Masalah:* Pemanggilan `new Date().getFullYear()` di dalam static shell `Footer` memicu `blocking-prerender-current-time` pada `next build`.
   - *Perbaikan:* Menjadikan `Footer` komponen tersimpan dengan direktif `"use cache"`.
3. **Turbopack Loopback Socket `EACCES` di Windows + Node 25:**
   - *Masalah:* Child process loader `@tailwindcss/turbopack` ditolak saat membuka soket TCP lokal pada rentang port terproteksi Windows.
   - *Perbaikan:* Mengatur `turbopack.root` dan `experimental.turbopackPluginRuntimeStrategy: "forceWorkerThreads"` pada `next.config.mjs`.

## 4. Verifikasi Migrasi & Seed PostgreSQL 18 Lokal (`[x]`)

- [x] Migrasi Prisma `20261210011244_init` berhasil diterapkan ke PostgreSQL 18 (`127.0.0.1:5432`, database `kumeru`).
- [x] Eksekusi `npm run db:seed` dijalankan **2 kali berturut-turut** dan terverifikasi idempotent tanpa duplikasi:
  - `totalUsers = 2` (`admin@kumeru.test` role `ADMIN`, `user@kumeru.test` role `USER`, keduanya terverifikasi `bcrypt.compare = true`).
  - `totalEvents = 5` (`2 FREE`, `3 PAID`, `5 PUBLISHED`), seluruh slug, kategori, harga, dan 5 file poster lokal `public/image/event/*.jpg` cocok 100%.
