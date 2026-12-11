# Changelog — KUMERU

## [0.1.0] — 2026-12-10

### Added
- **Konversi JavaScript & Arsitektur `src/`:** Migrasi penuh starter proyek ke JavaScript ESM (`jsconfig.json`, `next.config.mjs`, `eslint.config.mjs`) dengan pemisahan `app/`, `actions/`, `components/`, `lib/`, `services/`, dan `utils/`.
- **Database & Seed Prisma 7:** Skema PostgreSQL (`User`, `Category`, `Event`, `Bookmark`) dengan index pencarian, constraint unik slug & bookmark, relasi cascade/restrict, serta `prisma/seed.js` idempotent berisi 2 akun demo, 6 kategori, dan 5 event dummy.
- **Autentikasi & RBAC Server-Side:** Sesi cookie terenkripsi `iron-session`, hashing `bcryptjs` (12 rounds), pelindung timing-attack login, pencegahan open-redirect, serta guard `requireUser`, `requireAdmin`, `assertUser`, dan `assertAdmin`.
- **Fitur Inti & API:** Server Actions dan REST Route Handlers untuk auth (`/api/auth/*`), katalog & CRUD event (`/api/events/*`), manajemen kategori (`/api/categories/*`), bookmark pengguna (`/api/bookmarks`), serta penyaji media poster aman (`/media/[file]`).
- **UI/UX & Halaman Lengkap:** Beranda kurasi, Jelajahi Event (search, filter, sort, pagination), Detail Event, Login, Register, User Dashboard, Bookmark Saya, Pengaturan Profil, Admin Dashboard (statistik real-time DB), Kelola Event, Buat/Edit Event, Kelola Kategori, dan Data Pengguna.
- **5 Poster Event Lokal (4:5):** Pembuatan 5 poster portrait resolusi `1200x1500` tanpa watermark di `public/image/event/`.
- **Testing & Dokumentasi:** 16 pengujian otomatis Vitest (`tests/*.test.js`) serta `README.md` dan 11 dokumen teknis di `docs/`.

### Fixed
- **Alur Login/Register & Isolasi Admin:** Pengguna (`USER`) yang baru masuk atau mendaftar diarahkan langsung ke Beranda (`/`), sedangkan akun `ADMIN` diisolasi khusus di `/admin/*`.
- **Modal Pendaftaran & Demo Link UX:** Menambahkan `RegistrationButton` dengan modal interaktif detail pendaftaran serta proteksi agar URL contoh (`example.org`) tidak membuka halaman mati eksternal dan menyediakan salin ringkasan jadwal event.
- **Palet Warna & Micro-Interactions:** Memperbarui latar belakang ke *Nordic slate mist* (`#e8edf4`) dengan kartu `#ffffff` dan border `#cfd7e3`, menambahkan segmented filter pill animasi geser di `/events`, toggle tampilkan/sembunyikan password di form auth, serta animasi *sliding active pill* dan *card-enter*.
- **UI & Interaksi:** Mengganti seluruh `<select>` bawaan browser dengan komponen kustom aksesibel `SelectMenu` (animasi popover, navigasi keyboard, filter instan via `useTransition`), menu akun dropdown di `Navbar`, indikator menu aktif, serta perbaikan `cursor: pointer` dan feedback tekan tombol pada Tailwind CSS v4.
- **DOM Hydration, DevTools, & Metadata Next.js 16:** Memindahkan `<ConfirmDialog>` ke dalam `<td>` pada tabel `/admin/events` (mencegah error `<dialog>` di dalam `<tbody>`), menambahkan `DynamicMetadataMarker` (`await connection()`) pada `/events/[slug]`, melengkapi atribut `id`/`name`/`autoComplete` serta `aria-labelledby`, dan memperbaiki double-encoding `%2520` pada path logo.
- **Hardening Keamanan API & Upload:** Menambahkan `assertSameOrigin` (anti-CSRF) pada seluruh mutasi REST `/api/*`, rotasi sesi saat login, regex ketat path poster JSON, serta pembersihan file poster otomatis bila validasi/penyimpanan DB gagal.
- Penanganan status ketika PostgreSQL belum dihubungkan melalui `isDatabaseUnavailable` dan komponen `DbUnavailableNotice` tanpa data statis palsu.
- Konfigurasi `turbopack.root` dan `turbopackPluginRuntimeStrategy` pada `next.config.mjs` untuk kompatibilitas build Windows + Node 25.
- Caching tahun hak cipta pada `Footer` (`"use cache"`) agar sesuai aturan prerender `cacheComponents: true` Next.js 16.
