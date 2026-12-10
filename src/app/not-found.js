import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-start justify-center px-4 py-16">
      <p className="font-mono text-sm font-semibold text-[#d94e16]">404</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#14111d]">
        Halaman atau event tidak ditemukan
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[#524e5e]">
        Tautan yang kamu buka mungkin sudah dihapus, masih berstatus draft, atau alamat URL keliru.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link
          href="/events"
          className="inline-flex h-10 items-center rounded-lg bg-[#14111d] px-4 text-sm font-medium text-white hover:bg-[#2a243b]"
        >
          Jelajahi Event
        </Link>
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
