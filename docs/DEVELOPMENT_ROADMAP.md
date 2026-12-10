# Development Roadmap — KUMERU

## Pekerjaan Selesai (`[x]`)

- [x] **Phase 1 — Project Audit:** Pemeriksaan struktur repo, Node v25, PostgreSQL 18 lokal, logo KUMERU, dan aturan Next.js 16 `cacheComponents`.
- [x] **Phase 2 — Planning & JavaScript Setup:** Konversi dari TypeScript ke JavaScript ESM, penataan struktur `src/`, instalasi Prisma 7, `iron-session`, `bcryptjs`, `zod`, `lucide-react`, `sonner`, dan `vitest`.
- [x] **Phase 3 — UI/UX & Design System:** Sistem warna editorial hangat & obsidian selaras logo KUMERU, tipografi Plus Jakarta Sans + JetBrains Mono, komponen kartu 4:5, skeleton, dialog konfirmasi, toast, dan layout responsif.
- [x] **Phase 4 — Database Schema & Seed Code:** Penulisan `prisma/schema.prisma`, `prisma.config.mjs`, `prisma generate`, dan script idempotent `prisma/seed.js` (2 akun demo + 5 event dummy).
- [x] **Phase 5 — Authentication & RBAC:** Implementasi register, login, logout, session cookie `httpOnly`, dan otorisasi server-side `USER` vs `ADMIN`.
- [x] **Phase 6 — Core Features & 5 Posters:** Implementasi CRUD event, unggah poster tervalidasi magic-byte, manajemen kategori, pencarian/filter/sorting/pagination, detail event, bookmark pribadi, dashboard user & admin, serta 5 file poster `1200x1500` di `public/image/event/`.
- [x] **Phase 7 — Testing, Lint, & Build:** 16 pengujian Vitest lulus, ESLint bersih tanpa warning/error, dan verifikasi production build Next.js 16.
- [x] **Phase 8 — Technical Documentation:** Penyusunan `README.md` dan seluruh 11 dokumen teknis di `docs/`.
- [x] **Koneksi, Migrasi, & Seed PostgreSQL 18 Lokal:** Migrasi `20261210011244_init` dan `npm run db:seed` (uji idempotensi 2x) berhasil diverifikasi langsung ke database `kumeru`.

## Pengembangan Berikutnya (Opsional / Masa Depan)

- [ ] Pembatasan laju request (*rate limiting*) berbasis IP/Redis pada endpoint login dan registrasi.
- [ ] Ekspor kalender (`.ics` / Google Calendar link) pada halaman detail event.
- [ ] Pengujian end-to-end berbasis browser (Playwright) setelah database lokal terhubung.
