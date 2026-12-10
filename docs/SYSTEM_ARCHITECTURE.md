# System Architecture — KUMERU

## 1. Gambaran Arsitektur

KUMERU dibangun sebagai aplikasi monolitik modular berbasis **Next.js 16 App Router** (JavaScript ESM). Seluruh antarmuka pengguna, Server Actions, REST Route Handlers, autentikasi sesi, dan akses database berjalan dalam satu repositori dengan pemisahan lapisan yang tegas:

- **Presentation Layer (`src/app/`, `src/components/`):** React 19 Server Components sebagai default, dibantu Client Components khusus pada bagian interaktif (form, modal konfirmasi, toggle bookmark, menu mobile).
- **Transport & Mutation Layer (`src/actions/`, `src/app/api/`, `src/app/media/`):** Server Actions untuk mutasi form berbasis `useActionState` serta REST Route Handlers untuk akses JSON/multipart terstandar.
- **Data Access & Auth Layer (`src/lib/auth.js`, `src/lib/session.js`):** Satu pintu verifikasi sesi `iron-session` dan pemeriksaan role `USER` / `ADMIN` langsung ke database.
- **Domain Service Layer (`src/services/`):** Logika bisnis murni untuk event, kategori, bookmark, pengguna, dan unggahan poster.
- **Persistence Layer (`src/lib/db.js`, `prisma/`):** Prisma Client 7 dengan `@prisma/adapter-pg` ke PostgreSQL.

## 2. Diagram Arsitektur Komponen

```mermaid
flowchart TD
    Browser["Browser (Desktop & Mobile)"]
    Pages["Next.js App Router Pages (Server & Client Components)"]
    Actions["Server Actions (src/actions/*)"]
    Routes["REST Route Handlers (src/app/api/* & /media/*)"]
    Validation["Zod Schemas (src/utils/validation.js)"]
    DAL["Auth DAL & iron-session (src/lib/auth.js, session.js)"]
    Services["Domain Services (event, category, bookmark, user, upload)"]
    Prisma["Prisma Client 7 (@prisma/adapter-pg)"]
    PG[("PostgreSQL 18")]
    FS[("Local Storage (public/image/event & uploads/)")]

    Browser --> Pages
    Browser --> Actions
    Browser --> Routes
    Pages --> DAL
    Pages --> Services
    Actions --> Validation
    Actions --> DAL
    Actions --> Services
    Routes --> Validation
    Routes --> DAL
    Routes --> Services
    DAL --> Prisma
    Services --> Prisma
    Services --> FS
    Prisma --> PG
```

## 3. Alur Autentikasi & Otorisasi Server-Side

Cookie sesi `kumeru_session` hanya menyimpan `{ userId }` dalam bentuk terenkripsi (`iron-session`, `httpOnly`, `sameSite: "lax"`, `secure` di production). Role pengguna **tidak pernah** dipercaya dari client maupun disimpan permanen di cookie, melainkan selalu dibaca ulang dari tabel `User` melalui `getCurrentUser()`.

```mermaid
sequenceDiagram
    participant U as Browser
    participant A as Server Action / API Route
    participant S as iron-session Cookie
    participant D as Auth DAL (assertAdmin / assertUser)
    participant DB as PostgreSQL (Prisma)

    U->>A: POST Request (Form / JSON)
    A->>D: Verifikasi hak akses
    D->>S: Dekripsi kumeru_session
    S-->>D: { userId }
    D->>DB: SELECT id, name, email, role FROM User WHERE id = userId
    DB-->>D: User record (role = ADMIN / USER)
    alt Tidak login / Role tidak sesuai
        D-->>A: Throw AuthError (401 / 403) atau Redirect
        A-->>U: Respon ditolak
    else Terotorisasi
        D-->>A: Safe User Object
        A->>DB: Jalankan service & mutasi data
        A-->>U: Respon sukses + revalidatePath
    end
```

## 4. Strategi Caching & Streaming (`cacheComponents: true`)

Next.js 16 mengaktifkan `cacheComponents: true` dan `partialPrefetching: true`. Karena pembacaan `cookies()`, `params`, dan `searchParams` terjadi pada waktu request, seluruh komponen yang membaca data sesi atau parameter URL ditempatkan di balik batas `<Suspense>` dengan skeleton UI sehingga *static shell* halaman tetap dapat di-prerender secara instan.
