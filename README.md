# KUMERU — Discover What's Happening.

**KUMERU** (*Kumpulan Event Terbaru*) adalah aplikasi web *event discovery* berbasis Next.js App Router dan PostgreSQL untuk menemukan informasi seminar, workshop, konferensi, teknologi, desain, musik, dan kegiatan komunitas dalam satu direktori terpusat.

> KUMERU adalah direktori penemuan event, bukan marketplace tiket. Event berbayar menampilkan harga resmi serta tautan pendaftaran eksternal milik penyelenggara tanpa payment gateway internal.

## Pemenuhan Aspek Wajib (JavaScript Full-Stack & CRUD)

- **100% JavaScript (ESM):** Seluruh aplikasi (`src/`, `prisma/seed.js`, `tests/`, konfigurasi) ditulis menggunakan JavaScript tanpa TypeScript.
- **CRUD Lengkap:**
  - **Event** (`Create`, `Read`, `Update`, `Delete` + toggle `DRAFT`/`PUBLISHED` + unggah poster lokal)
  - **Category** (`Create`, `Read`, `Update`, `Delete` + proteksi kategori terpakai)
  - **Bookmark** (`Create`, `Read`, `Delete` per pengguna)
  - **User Profile** (`Read`, `Update` nama & password)
- **1. Security (Auth):** Sesi cookie terenkripsi `httpOnly` (`iron-session`), password hashing `bcryptjs` (cost 12 + pelindung timing-attack), proteksi role `ADMIN`/`USER` & kepemilikan data di server (`src/lib/auth.js`), validasi Zod, anti-CSRF `assertSameOrigin`, anti-open-redirect, dan validasi *magic-byte* upload gambar.
- **2. Database:** PostgreSQL 18 + Prisma 7 (`@prisma/adapter-pg`), relasi `User`, `Category`, `Event`, `Bookmark`, index pencarian, migrasi terstruktur, dan seed idempotent.
- **3. UI/UX:** Desain editorial responsif dengan palet *Nordic slate mist* nyaman di mata, `SlidingNav` interaktif, `SelectMenu` aksesibel, dialog konfirmasi, skeleton streaming, toast notifikasi, serta 5 poster 4:5 lokal.
- **4. Testing:** Pengujian otomatis menggunakan Vitest pada `tests/` (validasi, auth & RBAC, CRUD event/kategori/profil, bookmark, dan keamanan upload).

## Fitur Utama

- **Eksplorasi Publik:** Beranda kurasi, halaman katalog `/events` dengan pencarian kata kunci, filter kategori, filter biaya (`FREE`/`PAID`), filter rentang tanggal, pengurutan (`newest`/`soonest`), serta pagination.
- **Detail Event:** Poster portrait 4:5 resolusi tinggi (`1200x1500`), jadwal WIB, lokasi, penyelenggara, biaya (`Gratis` atau Rupiah), status waktu nyata (*Akan datang*, *Sedang berlangsung*, *Ended*), tombol bookmark, dan tautan pendaftaran eksternal.
- **Autentikasi & Otorisasi 2 Role:** Registrasi, login, logout, password hashing (`bcryptjs`, cost 12), cookie sesi terenkripsi (`iron-session`, `httpOnly`), serta pemisahan hak akses `USER` dan `ADMIN` di sisi server.
- **Bookmark & Profil Pengguna:** Simpan/hapus bookmark tanpa duplikasi, proteksi kepemilikan data per pengguna, halaman dashboard pengguna, dan pengaturan nama serta kata sandi.
- **Dashboard & Manajemen Admin:** Statistik langsung dari database (total, published, draft, user, free, paid), CRUD event lengkap dengan unggah poster tervalidasi magic-byte, toggle cepat `DRAFT`/`PUBLISHED`, manajemen kategori, dan daftar pengguna.

## Technology Stack

- **Framework:** Next.js 16.5.1 (App Router, `src/` directory, **JavaScript ESM**)
- **UI & Styling:** React 19.3.1, Tailwind CSS 4.3.3 (`@tailwindcss/turbopack`), `lucide-react`, `sonner`
- **Database & ORM:** PostgreSQL 18 + Prisma 7.10.1 (`@prisma/adapter-pg`)
- **Authentication:** `iron-session` 9.1.1 + `bcryptjs` 3.0.3
- **Validation:** Zod 4.6.7
- **Testing & Quality:** Vitest 5.1.2, ESLint 10


## Dokumentasi Teknis (`docs/`)

1. [PROJECT_OVERVIEW.md](docs/PROJECT_OVERVIEW.md)
2. [FEATURE_DOCUMENTATION.md](docs/FEATURE_DOCUMENTATION.md)
3. [SYSTEM_ARCHITECTURE.md](docs/SYSTEM_ARCHITECTURE.md)
4. [DATABASE_DOCUMENTATION.md](docs/DATABASE_DOCUMENTATION.md)
5. [API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)
6. [PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md)
7. [SETUP_GUIDE.md](docs/SETUP_GUIDE.md)
8. [TESTING_DOCUMENTATION.md](docs/TESTING_DOCUMENTATION.md)
9. [CHANGELOG.md](docs/CHANGELOG.md)
10. [DEVELOPMENT_ROADMAP.md](docs/DEVELOPMENT_ROADMAP.md)
11. [DEVELOPER_HANDOVER.md](docs/DEVELOPER_HANDOVER.md)
# kumeru
