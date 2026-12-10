# Database Documentation — KUMERU

## 1. Spesifikasi Database

- **RDBMS:** PostgreSQL 18
- **ORM:** Prisma 7.10.1 (`@prisma/client`, `@prisma/adapter-pg`)
- **Schema File:** `prisma/schema.prisma`
- **Config File:** `prisma.config.mjs`
- **Seed Script:** `prisma/seed.js`

## 2. Diagram Relasi Entitas (ERD)

```mermaid
erDiagram
    USER ||--o{ BOOKMARK : saves
    CATEGORY ||--o{ EVENT : classifies
    EVENT ||--o{ BOOKMARK : referenced_by

    USER {
        string id PK
        string name
        string email UK
        string passwordHash
        enum role "ADMIN | USER"
        datetime createdAt
        datetime updatedAt
    }

    CATEGORY {
        string id PK
        string name UK
        string slug UK
        datetime createdAt
        datetime updatedAt
    }

    EVENT {
        string id PK
        string title
        string slug UK
        string shortDescription
        string description
        string poster
        string organizer
        string location
        datetime startAt
        datetime endAt
        enum type "FREE | PAID"
        int price
        string registrationUrl
        enum status "DRAFT | PUBLISHED"
        string categoryId FK
        datetime createdAt
        datetime updatedAt
    }

    BOOKMARK {
        string id PK
        string userId FK
        string eventId FK
        datetime createdAt
    }
```

## 3. Detail Tabel, Kolom, & Constraint

### Tabel `User`
| Kolom | Tipe | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `String` (`cuid()`) | `PRIMARY KEY` | ID unik pengguna |
| `name` | `VarChar(100)` | `NOT NULL` | Nama tampilan pengguna |
| `email` | `VarChar(255)` | `UNIQUE, NOT NULL` | Email login (huruf kecil) |
| `passwordHash` | `String` | `NOT NULL` | Hash `bcryptjs` (12 rounds) |
| `role` | `Role` (`ADMIN` / `USER`) | `DEFAULT USER` | Peran otorisasi |
| `createdAt` | `DateTime` | `DEFAULT now()` | Waktu pembuatan akun |
| `updatedAt` | `DateTime` | `@updatedAt` | Waktu pembaruan terakhir |

### Tabel `Category`
| Kolom | Tipe | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `String` (`cuid()`) | `PRIMARY KEY` | ID kategori |
| `name` | `VarChar(60)` | `UNIQUE, NOT NULL` | Nama kategori |
| `slug` | `VarChar(80)` | `UNIQUE, NOT NULL` | Slug URL kategori |
| `createdAt` | `DateTime` | `DEFAULT now()` | Waktu dibuat |
| `updatedAt` | `DateTime` | `@updatedAt` | Waktu diperbarui |

### Tabel `Event`
| Kolom | Tipe | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `String` (`cuid()`) | `PRIMARY KEY` | ID event |
| `title` | `VarChar(150)` | `NOT NULL` | Judul event |
| `slug` | `VarChar(170)` | `UNIQUE, NOT NULL` | Slug URL unik |
| `shortDescription` | `VarChar(300)` | `NOT NULL` | Ringkasan kartu event |
| `description` | `Text` | `NOT NULL` | Deskripsi lengkap |
| `poster` | `String` | `NOT NULL` | Path lokal poster (`/image/event/*` atau `/media/*`) |
| `organizer` | `VarChar(120)` | `NOT NULL` | Nama penyelenggara |
| `location` | `VarChar(160)` | `NOT NULL` | Kota/venue atau `Online` |
| `startAt` | `DateTime` | `NOT NULL` | Waktu mulai |
| `endAt` | `DateTime` | `NOT NULL` | Waktu selesai |
| `type` | `EventType` (`FREE` / `PAID`) | `DEFAULT FREE` | Jenis biaya |
| `price` | `Int?` | `NULLABLE` | Harga dalam Rupiah (`0` untuk `FREE`, `> 0` untuk `PAID`) |
| `registrationUrl` | `String` | `NOT NULL` | Tautan pendaftaran eksternal |
| `status` | `EventStatus` (`DRAFT` / `PUBLISHED`) | `DEFAULT DRAFT` | Status publikasi |
| `categoryId` | `String` | `FK -> Category.id (RESTRICT)` | Mencegah kategori terhapus bila masih dipakai |
| `createdAt` | `DateTime` | `DEFAULT now()` | Waktu dibuat |
| `updatedAt` | `DateTime` | `@updatedAt` | Waktu diperbarui |

**Indexes pada `Event`:**
- `@@index([status, startAt])` — mempercepat katalog publik & pengurutan jadwal.
- `@@index([categoryId])` — mempercepat filter kategori.
- `@@index([type])` — mempercepat filter `FREE` / `PAID`.

### Tabel `Bookmark`
| Kolom | Tipe | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `String` (`cuid()`) | `PRIMARY KEY` | ID bookmark |
| `userId` | `String` | `FK -> User.id (CASCADE)` | Pemilik bookmark |
| `eventId` | `String` | `FK -> Event.id (CASCADE)` | Event yang disimpan (otomatis terhapus saat event dihapus) |
| `createdAt` | `DateTime` | `DEFAULT now()` | Waktu disimpan |

**Constraints & Indexes pada `Bookmark`:**
- `@@unique([userId, eventId])` — mencegah duplikasi bookmark oleh user yang sama.
- `@@index([eventId])` — mempercepat penghitungan jumlah bookmark per event.

## 4. Data Seed (`prisma/seed.js`)

Script seed bersifat **idempotent** menggunakan `upsert` berdasarkan `email` (User) dan `slug` (Category & Event), serta menolak dijalankan bila `NODE_ENV=production`:

- **2 Akun Demo:** `admin@kumeru.test` (`ADMIN`) dan `user@kumeru.test` (`USER`) dengan password ter-hash `bcryptjs`.
- **6 Kategori:** `Technology`, `Workshop`, `Design`, `Music & Entertainment`, `Education & Seminar`, `Community`.
- **5 Event Dummy (`PUBLISHED`):**
  1. `indonesia-tech-connect-2026` — `FREE` (`Rp0`), Surabaya, 20 Des 2026 09.00–15.00 WIB, poster `/image/event/indonesia-tech-connect.jpg`.
  2. `creative-minds-workshop` — `FREE` (`Rp0`), Surabaya, 23 Des 2026 10.00–14.00 WIB, poster `/image/event/creative-minds-workshop.jpg`.
  3. `ui-ux-design-conference-2026` — `PAID` (`Rp75.000`), Surabaya, 27 Des 2026 09.00–16.00 WIB, poster `/image/event/ui-ux-design-conference.jpg`.
  4. `modern-web-development-bootcamp` — `PAID` (`Rp125.000`), Online, 5 Jan 2027 13.00–17.00 WIB, poster `/image/event/modern-web-development.jpg`.
  5. `indie-music-festival-2027` — `PAID` (`Rp150.000`), Surabaya, 10 Jan 2027 16.00–22.00 WIB, poster `/image/event/indie-music-festival.jpg`.
