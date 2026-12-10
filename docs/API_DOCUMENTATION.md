# API Documentation — KUMERU

Selain **Server Actions** pada `src/actions/*` untuk interaksi form antarmuka, KUMERU menyediakan **REST Route Handlers** berformat JSON/multipart di bawah `/api/*` serta endpoint media `/media/[file]`.

## Konvensi Umum

- **Format Response Error:**
  ```json
  {
    "error": "Pesan kesalahan yang aman ditampilkan",
    "fieldErrors": { "namaField": "Pesan validasi per field" }
  }
  ```
- **Kode Status:** `200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `503 Service Unavailable` (bila database belum terhubung).

---

## 1. Authentication Endpoints

### `POST /api/auth/register`
- **Akses:** Publik
- **Body (JSON):** `{ "name": "Budi", "email": "budi@contoh.id", "password": "Password123", "confirmPassword": "Password123" }`
- **Validasi:** `registerSchema` (nama 2–100 karakter, email valid, password ≥ 8 karakter huruf & angka). Role selalu dikunci ke `USER`.
- **Response `201`:** `{ "user": { "id", "name", "email", "role": "USER", "createdAt" } }` + Set-Cookie `kumeru_session`.

### `POST /api/auth/login`
- **Akses:** Publik
- **Body (JSON):** `{ "email": "user@kumeru.test", "password": "User123!" }`
- **Response `200`:** `{ "user": { "id", "name", "email", "role", "createdAt" } }` + Set-Cookie `kumeru_session`.
- **Response `401`:** `{ "error": "Email atau password salah." }`.

### `POST /api/auth/logout`
- **Akses:** Publik / Terautentikasi
- **Response `200`:** `{ "ok": true }` + menghapus cookie `kumeru_session`.

### `GET /api/auth/me`
- **Akses:** Publik / Terautentikasi
- **Response `200`:** `{ "user": { ... } }` atau `{ "user": null }`.

---

## 2. Event Endpoints

### `GET /api/events`
- **Akses:** Publik (hanya mengembalikan event berstatus `PUBLISHED`)
- **Query Parameters:**
  - `q` (string, opsional): kata kunci pada judul, deskripsi singkat, penyelenggara, atau lokasi.
  - `category` (string, opsional): slug kategori.
  - `type` (`FREE` | `PAID`, opsional).
  - `date` (`upcoming` | `today` | `week` | `month` | `past`, opsional).
  - `sort` (`newest` | `soonest`, default `newest`).
  - `page` (integer ≥ 1, default `1`, 9 item per halaman).
- **Response `200`:** `{ "events": [...], "total": 5, "page": 1, "totalPages": 1 }`.

### `POST /api/events`
- **Akses:** Khusus `ADMIN` (`401` jika belum login, `403` jika role `USER`)
- **Body:** `multipart/form-data` (beserta file `poster` JPG/PNG/WebP ≤ 2 MB) atau JSON (dengan path poster lokal valid).
- **Validasi:** `eventSchema` + verifikasi magic-byte gambar pada `upload-service.js`.
- **Response `201`:** `{ "event": { ... } }`.

### `GET /api/events/[id]`
- **Akses:** Publik berdasarkan `slug` (hanya `PUBLISHED`); `ADMIN` juga dapat mengambil berdasarkan `id` termasuk `DRAFT`.
- **Response `200`:** `{ "event": { ... } }` atau `404`.

### `PUT /api/events/[id]`
- **Akses:** Khusus `ADMIN`
- **Body:** `multipart/form-data` atau JSON sesuai `eventSchema`.
- **Response `200`:** `{ "event": { ... } }`.

### `PATCH /api/events/[id]`
- **Akses:** Khusus `ADMIN`
- **Body (JSON):** `{ "status": "PUBLISHED" }` atau `{ "status": "DRAFT" }`.
- **Response `200`:** `{ "event": { ... } }`.

### `DELETE /api/events/[id]`
- **Akses:** Khusus `ADMIN`
- **Efek:** Menghapus event, membersihkan bookmark terkait (`ON DELETE CASCADE`), dan menghapus file poster unggahan bila berasal dari `/media/*`.
- **Response `200`:** `{ "ok": true }`.

---

## 3. Category Endpoints

### `GET /api/categories`
- **Akses:** Publik
- **Response `200`:** `{ "categories": [{ "id", "name", "slug", "_count": { "events": 2 } }] }`.

### `POST /api/categories`
- **Akses:** Khusus `ADMIN`
- **Body (JSON):** `{ "name": "Technology" }`
- **Response `201`:** `{ "category": { "id", "name", "slug" } }`.

### `PUT /api/categories/[id]`
- **Akses:** Khusus `ADMIN`
- **Body (JSON):** `{ "name": "Nama Baru" }`
- **Response `200`:** `{ "category": { ... } }`.

### `DELETE /api/categories/[id]`
- **Akses:** Khusus `ADMIN`
- **Aturan:** Mengembalikan `409 Conflict` bila kategori masih dipakai oleh event.
- **Response `200`:** `{ "ok": true }`.

---

## 4. Bookmark & Media Endpoints

### `GET /api/bookmarks`
- **Akses:** Terautentikasi (`USER` / `ADMIN`), selalu terbatas pada `userId` milik sesi aktif.
- **Response `200`:** `{ "bookmarks": [ ...daftar event... ] }`.

### `POST /api/bookmarks`
- **Akses:** Terautentikasi
- **Body (JSON):** `{ "eventId": "cuid_event" }`
- **Aturan:** Idempotent (klik ganda tidak membuat duplikat) dan hanya mengizinkan event `PUBLISHED`.
- **Response `201`:** `{ "bookmarked": true }`.

### `DELETE /api/bookmarks?eventId=<id>`
- **Akses:** Terautentikasi (hanya menghapus bookmark milik sesi sendiri).
- **Response `200`:** `{ "bookmarked": false }`.

### `GET /media/[file]`
- **Akses:** Publik
- **Keamanan:** Memvalidasi nama file dengan pola UUID ketat (`^[a-f0-9-]{36}\.(jpg|png|webp)$`) untuk mencegah path traversal, serta mengirim header `X-Content-Type-Options: nosniff`.
