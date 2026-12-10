"use client";

import Link from "next/link";

export default function GlobalError({ reset }) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-start justify-center px-4 py-16">
      <p className="font-mono text-sm font-semibold text-[#c62828]">Gangguan Halaman</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#14111d]">
        Gagal memuat halaman
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[#524e5e]">
        Permintaan tidak dapat diselesaikan saat ini. Pastikan koneksi database aktif lalu coba muat ulang halaman.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex h-10 items-center rounded-lg bg-[#d94e16] px-4 text-sm font-medium text-white hover:bg-[#bd400e]"
        >
          Coba Lagi
        </button>
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-lg border border-[#cbc6b9] bg-white px-4 text-sm font-medium text-[#14111d] hover:bg-[#f2f0ea]"
        >
          Ke Beranda
        </Link>
      </div>
    </div>
  );
}
