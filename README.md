# KUMERU — Discover What's Happening.

**KUMERU** (*Kumpulan Event Terbaru*) adalah aplikasi web *event discovery* berbasis Next.js App Router dan PostgreSQL untuk menemukan informasi seminar, workshop, konferensi, teknologi, desain, musik, dan kegiatan komunitas dalam satu direktori terpusat.

> KUMERU adalah direktori penemuan event, bukan marketplace tiket. Event berbayar menampilkan harga resmi serta tautan pendaftaran eksternal milik penyelenggara tanpa payment gateway internal.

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

## Instalasi & Konfigurasi

1. **Install dependency**
   ```bash
   npm install
   ```

2. **Siapkan file environment**
   Salin `.env.example` menjadi `.env.local` lalu sesuaikan kredensial PostgreSQL lokalmu (mendukung field terpisah gaya Laravel maupun `DATABASE_URL` langsung):
   ```env
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_DATABASE=kumeru
   DB_USERNAME=postgres
   DB_PASSWORD=PASSWORD_ANDA
   SESSION_SECRET="minimal-32-karakter-acak-untuk-enkripsi-cookie-sesi"
   ```

3. **Jalankan migrasi Prisma & seed data awal**
   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

4. **Jalankan server development**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`.

## Pengujian & Build

```bash
npm test          # Menjalankan seluruh pengujian Vitest
npm run lint      # Memeriksa kualitas kode dengan ESLint
npm run build     # Membuat production build Next.js
```

## Akun Demo (Khusus Development / Testing)

Dibuat otomatis oleh `npm run db:seed` (ditolak otomatis bila `NODE_ENV=production`):

| Role | Nama | Email | Password |
| :--- | :--- | :--- | :--- |
| `ADMIN` | Kumeru Administrator | `admin@kumeru.test` | `Admin123!` |
| `USER` | Demo User | `user@kumeru.test` | `User123!` |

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
