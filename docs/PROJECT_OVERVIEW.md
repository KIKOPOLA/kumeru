# Project Overview — KUMERU

## 1. Latar Belakang & Masalah

Informasi kegiatan publik seperti seminar kampus, komunitas teknologi, workshop kreatif, konferensi desain, dan pertunjukan musik sering tersebar di banyak kanal media sosial tanpa struktur pencarian yang seragam. Calon peserta kesulitan menyaring acara berdasarkan kota, jadwal, kategori, maupun biaya pendaftaran.

## 2. Solusi & Tujuan

**KUMERU** (*Kumpulan Event Terbaru* — *"Discover What's Happening."*) menyediakan satu direktori web yang terstruktur untuk:

- Mengumpulkan informasi event terkurasi beserta poster, deskripsi, jadwal WIB, lokasi, penyelenggara, dan harga.
- Memudahkan pencarian dan penyaringan berdasarkan kata kunci, kategori, biaya (`FREE` / `PAID`), dan waktu pelaksanaan.
- Memungkinkan pengguna terdaftar menyimpan event pilihan ke dalam daftar bookmark pribadi.
- Menyediakan panel administrasi bagi pengelola untuk menerbitkan, memperbarui, mengarsipkan sebagai draft, dan mengelola kategori event.

## 3. Target Pengguna

- **Pengunjung Publik:** Mencari informasi event tanpa wajib membuat akun.
- **Pengguna Terdaftar (`USER`):** Menyimpan bookmark event favorit dan mengelola akun pribadi.
- **Administrator (`ADMIN`):** Mengelola katalog event, kategori, status publikasi, dan memantau statistik platform.

## 4. Ruang Lingkup (Scope)

### Termasuk dalam Ruang Lingkup
- [x] Aplikasi monolitik full-stack dalam satu repositori Next.js (JavaScript ESM).
- [x] Pencarian, filter multi-kriteria, sorting, dan pagination katalog event publik.
- [x] Halaman detail event lengkap dengan status waktu (*Akan datang*, *Sedang berlangsung*, *Ended*).
- [x] Autentikasi berbasis sesi cookie terenkripsi (`iron-session`) dengan dua role (`ADMIN`, `USER`).
- [x] Sistem bookmark pribadi anti-duplikasi.
- [x] Panel CRUD event, unggah poster lokal tervalidasi, dan manajemen kategori untuk Admin.

### Di Luar Ruang Lingkup (Non-Goals)
- [ ] Pemrosesan pembayaran tiket atau payment gateway (pendaftaran diarahkan ke URL eksternal penyelenggara).
- [ ] Sistem check-in QR code atau penerbitan e-ticket internal.
- [ ] Backend terpisah di luar Next.js (seperti Express atau Laravel).
