# Setup Guide — KUMERU

## 1. Prasyarat Sistem

- **Node.js:** v22.18+ LTS (direkomendasikan) atau v24+ / v25
- **npm:** v10+
- **PostgreSQL:** v15+ (terdeteksi PostgreSQL 18 terpasang pada `C:\Program Files\PostgreSQL\18` di port `5432`)

## 2. Langkah Instalasi

1. Masuk ke direktori proyek dan pasang seluruh dependency:
   ```bash
   cd c:\laragon\www\kumeru
   npm install
   ```

2. Buat file `.env.local` dari `.env.example`:
   ```bash
   copy .env.example .env.local
   ```

3. Isi variabel pada `.env.local` (mendukung format field terpisah ala Laravel maupun `DATABASE_URL` langsung):
   ```env
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_DATABASE=kumeru
   DB_USERNAME=postgres
   DB_PASSWORD=PASSWORD_POSTGRES_ANDA
   SESSION_SECRET="minimal-32-karakter-acak-gunakan-crypto-randomBytes"
   NEXT_PUBLIC_ADMIN_WHATSAPP="6281234567890"
   ```
   Untuk membuat `SESSION_SECRET` acak melalui terminal:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

## 3. Menyiapkan PostgreSQL, Migrasi, & Seed

1. Pastikan service PostgreSQL berjalan di `localhost:5432` dan buat database `kumeru` bila belum ada (Prisma `migrate dev` juga otomatis membuatnya jika user PostgreSQL memiliki hak `CREATEDB`):
   ```sql
   CREATE DATABASE kumeru;
   ```

2. Generate Prisma Client dan jalankan migrasi skema:
   ```bash
   npm run db:generate
   npm run db:migrate -- --name init
   ```

3. Jalankan seed data awal (idempotent, aman diulang tanpa duplikasi):
   ```bash
   npm run db:seed
   ```
   Output yang diharapkan:
   `Seed complete: admin=admin@kumeru.test, user=user@kumeru.test, categories=6, events=5`

## 4. Menjalankan Server & Pengujian

- **Development Server:**
  ```bash
  npm run dev
  ```
  Akses di `http://localhost:3000`.

- **Menjalankan Vitest & Linter:**
  ```bash
  npm test
  npm run lint
  ```

- **Production Build & Start:**
  ```bash
  npm run build
  npm start
  ```

## 5. Troubleshooting

| Gejala | Penyebab | Solusi |
| :--- | :--- | :--- |
| Muncul kartu *"Database PostgreSQL belum dihubungkan"* di halaman | Kredensial `DATABASE_URL` di `.env.local` belum diisi atau database belum dimigrasi | Perbarui `DATABASE_URL` di `.env.local`, lalu jalankan `npm run db:migrate` dan `npm run db:seed` |
| PowerShell menolak menjalankan `npm` (`running scripts is disabled`) | Kebijakan ExecutionPolicy Windows PowerShell | Jalankan menggunakan `npm.cmd` (mis. `npm.cmd run dev`) atau gunakan terminal Command Prompt / Git Bash |
| Error `SESSION_SECRET must be set and at least 32 characters long` | `SESSION_SECRET` kosong atau kurang dari 32 karakter | Isi `SESSION_SECRET` minimal 32 karakter di `.env.local` lalu restart server |
| Turbopack gagal menghubungkan child process (`connect EACCES 127.0.0.1`) di Windows | Port loopback ephemeral diblokir Windows/Hyper-V atau Node 25 | Sudah ditangani di `next.config.mjs` melalui `experimental.turbopackPluginRuntimeStrategy: "forceWorkerThreads"` |
