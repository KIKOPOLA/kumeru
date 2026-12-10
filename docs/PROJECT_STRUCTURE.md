# Project Structure — KUMERU

```text
kumeru/
├── .agents/                    # Konfigurasi rules & skills AI agent workspace
├── docs/                       # 11 dokumen teknis proyek yang selalu diperbarui
├── prisma/
│   ├── schema.prisma           # Skema database PostgreSQL (User, Category, Event, Bookmark)
│   └── seed.js                 # Script seed idempotent (2 akun demo, 6 kategori, 5 event)
├── public/
│   └── image/
│       ├── logo/
│       │   └── logo kumeru.png # Logo resmi KUMERU
│       └── event/              # 5 poster lokal portrait 4:5 (1200x1500 JPG)
├── src/
│   ├── actions/                # Server Actions untuk mutasi form (auth, event, category, bookmark)
│   ├── app/
│   │   ├── (public)/           # Route group publik (/, /events, /events/[slug], /login, /register)
│   │   ├── (user)/             # Route group user terautentikasi (/dashboard, /bookmarks, /profile)
│   │   ├── admin/              # Panel admin (/admin, /admin/events, /new, /[id]/edit, /categories, /users)
│   │   ├── api/                # REST Route Handlers (/api/auth/*, /events/*, /categories/*, /bookmarks)
│   │   ├── media/[file]/       # Route Handler penyaji poster hasil unggahan runtime dari uploads/
│   │   ├── error.js            # Global error boundary
│   │   ├── globals.css         # Konfigurasi Tailwind CSS v4 & variabel tema KUMERU
│   │   ├── layout.js           # Root layout (font Plus Jakarta Sans & JetBrains Mono + Sonner toaster)
│   │   └── not-found.js        # Halaman 404 kustom
│   ├── components/             # Komponen UI reusable (Navbar, Footer, EventCard, EventForm, ConfirmDialog, dll.)
│   ├── lib/
│   │   ├── api.js              # Pemetaan error konsisten untuk Route Handlers & Server Actions
│   │   ├── auth.js             # Data Access Layer (getCurrentUser, requireUser, requireAdmin, assertAdmin)
│   │   ├── db.js               # Singleton Prisma Client (@prisma/adapter-pg) & deteksi status koneksi DB
│   │   └── session.js          # Manajemen cookie sesi terenkripsi iron-session
│   ├── services/               # Business logic & akses database per domain
│   │   ├── bookmark-service.js # Tambah/hapus/hitung/daftar bookmark milik user aktif
│   │   ├── category-service.js # Daftar, buat, ubah, dan proteksi hapus kategori
│   │   ├── event-service.js    # Katalog publik, filter, detail, CRUD admin, dan statistik
│   │   ├── upload-service.js   # Validasi ukuran & magic-byte gambar (JPG/PNG/WebP <= 2 MB)
│   │   └── user-service.js     # Registrasi, verifikasi login, hashing password, profil
│   └── utils/
│       ├── errors.js           # Kelas ServiceError & deteksi kode error Prisma (P2002, P2025)
│       ├── event.js            # Formatter harga Rupiah, tanggal/jam WIB, dan status waktu event
│       └── validation.js       # Skema Zod server-side (auth, event, kategori, query, safeRedirect)
├── tests/                      # Pengujian otomatis Vitest (validasi, auth/RBAC, CRUD/bookmark, upload)
├── uploads/                    # Direktori penyimpanan poster unggahan admin (diabaikan Git)
├── .env.example                # Contoh variabel environment tanpa secret asli
├── eslint.config.mjs           # Konfigurasi ESLint 10 (JavaScript)
├── jsconfig.json               # Konfigurasi alias path JavaScript (@/* -> ./src/*)
├── next.config.mjs             # Konfigurasi Next.js 16 (Cache Components, Partial Prefetching, Turbopack)
├── package.json                # Daftar dependency & script npm
├── prisma.config.mjs           # Konfigurasi Prisma 7 CLI & perintah seed
├── vitest.config.mjs           # Konfigurasi runner pengujian Vitest
└── README.md                   # Ringkasan utama proyek
```
