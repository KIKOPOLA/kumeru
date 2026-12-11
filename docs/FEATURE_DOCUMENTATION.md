# Feature Documentation — KUMERU

## 1. Ringkasan Fitur Berdasarkan Role

| Fitur | Pengunjung (Guest) | User (`USER`) | Admin (`ADMIN`) |
| :--- | :---: | :---: | :---: |
| Melihat beranda & katalog event `PUBLISHED` | Ya | Ya | Ya |
| Pencarian, filter, sorting, & pagination event | Ya | Ya | Ya |
| Melihat detail event (`PUBLISHED`) | Ya | Ya | — (Redirect ke `/admin`) |
| Mendaftar event (`Daftar Event` / `Info & Simulasi Daftar`) | Redirect ke Login | Ya | — |
| Registrasi & login akun | Ya | — | — |
| Menambah, melihat, & menghapus bookmark pribadi | Redirect ke Login | Ya | Ya |
| Mengubah nama profil & password sendiri | Tidak | Ya | Ya |
| Mengakses `/admin/*` & melihat statistik aplikasi | Tidak | Tidak (Redirect) | Ya |
| CRUD event, unggah poster, & ubah status `DRAFT`/`PUBLISHED` | Tidak | Tidak (`403`) | Ya |
| CRUD kategori & melihat daftar pengguna | Tidak | Tidak (`403`) | Ya |

## 2. Alur Pengguna (`USER`) & Pengunjung

1. **Penemuan Event (`/` & `/events`):**
   - Pengunjung mengetik kata kunci di kotak pencarian beranda atau membuka `/events`.
   - Filter bekerja melalui query string (`q`, `category`, `type`, `date`, `sort`, `page`) yang divalidasi oleh `eventQuerySchema`.
   - Setiap halaman menampilkan maksimal 9 kartu event (`PAGE_SIZE = 9`).
2. **Detail Event (`/events/[slug]`):**
   - Hanya event berstatus `PUBLISHED` yang dapat diakses publik; event `DRAFT` menghasilkan halaman `404`.
   - Status waktu dihitung otomatis terhadap waktu saat ini:
     - `UPCOMING` (*Akan datang*): sebelum `startAt`.
     - `ONGOING` (*Sedang berlangsung*): di antara `startAt` dan `endAt`.
     - `ENDED` (*Ended*): setelah `endAt` — halaman tetap dapat dilihat, namun tombol pendaftaran diganti indikator *Event Sudah Berakhir (Ended)*.
3. **Bookmark (`/bookmarks` & `/dashboard`):**
   - Klik tombol bookmark saat belum login mengarahkan pengunjung ke `/login?next=/events/<slug>`.
   - Setelah login, pengguna dapat menyimpan dan menghapus bookmark miliknya sendiri secara instan dengan notifikasi toast.
4. **Pengaturan Profil (`/profile`):**
   - Pengguna dapat memperbarui nama tampilan dan mengganti password setelah memverifikasi password lama.
5. **Kontak WhatsApp Admin (Pojok Kanan Bawah):**
   - Pengunjung maupun penyelenggara event pada halaman publik dan area user dapat menekan tombol melayang `WA Admin · Ajukan Event` di pojok kanan bawah untuk membuka WhatsApp (`wa.me`) ke nomor admin (`NEXT_PUBLIC_ADMIN_WHATSAPP`) dengan pesan pengajuan/konsultasi event terisi otomatis.

## 3. Alur Administrator (`ADMIN`)

1. **Dashboard Admin (`/admin`):**
   - Menampilkan metrik waktu nyata langsung dari PostgreSQL: total event, `PUBLISHED`, `DRAFT`, jumlah akun `USER`, event `FREE`, event `PAID`, serta 5 event terbaru.
2. **Manajemen Event (`/admin/events`, `/admin/events/new`, `/admin/events/[id]/edit`):**
   - Admin mengisi formulir event dan mengunggah poster portrait (JPG/PNG/WebP, maks. 2 MB).
   - Slug dibuat otomatis dari judul bila dikosongkan dan tetap bisa disesuaikan manual.
   - Status publikasi dapat diubah langsung dari tabel melalui tombol status (`DRAFT` ↔ `PUBLISHED`).
   - Penghapusan event meminta konfirmasi dialog dan otomatis menghapus bookmark terkait beserta file poster unggahan.
3. **Manajemen Kategori (`/admin/categories`):**
   - Admin dapat menambah kategori baru, mengubah nama kategori secara inline (slug ikut diperbarui), dan menghapus kategori yang belum dipakai oleh event.

## 4. Business Rules yang Ditegakkan di Server

- [x] Event `FREE` selalu disimpan dengan `price = 0`.
- [x] Event `PAID` wajib memiliki harga bilangan bulat lebih dari `Rp0` (maksimal `Rp100.000.000`).
- [x] Waktu selesai (`endAt`) wajib lebih besar daripada waktu mulai (`startAt`), dihitung dalam zona waktu WIB (`UTC+7`).
- [x] `slug` event wajib unik dan hanya menerima huruf kecil, angka, serta tanda hubung (`^[a-z0-9]+(?:-[a-z0-9]+)*$`).
- [x] URL pendaftaran wajib memakai protokol `http://` atau `https://` (menolak `javascript:` atau skema berbahaya).
- [x] Registrasi publik selalu mengunci role akun baru ke `USER`.
- [x] Kategori yang masih berelasi dengan event tidak dapat dihapus (`409 Conflict` + pesan jelas).
