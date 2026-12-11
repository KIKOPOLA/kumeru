import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";

export async function Footer() {
  "use cache";
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto border-t border-[#d5dbe5] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-sm">
            <BrandLogo size={32} showTagline />
            <p className="mt-3 text-sm leading-relaxed text-[#524e5e]">
              Kumpulan Event Terbaru. Direktori terkurasi untuk menemukan seminar, workshop, konferensi, teknologi, desain, musik, dan kegiatan komunitas.
            </p>
          </div>

          <div className="flex flex-wrap gap-10 text-sm">
            <div>
              <h3 className="font-semibold text-[#14111d]">Eksplorasi</h3>
              <ul className="mt-2.5 space-y-2 text-[#524e5e]">
                <li>
                  <Link href="/events" className="hover:text-[#14111d]">
                    Semua Event
                  </Link>
                </li>
                <li>
                  <Link href="/events?type=FREE" className="hover:text-[#14111d]">
                    Event Gratis
                  </Link>
                </li>
                <li>
                  <Link href="/events?date=upcoming" className="hover:text-[#14111d]">
                    Akan Datang
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-[#14111d]">Akun</h3>
              <ul className="mt-2.5 space-y-2 text-[#524e5e]">
                <li>
                  <Link href="/login" className="hover:text-[#14111d]">
                    Masuk
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-[#14111d]">
                    Daftar
                  </Link>
                </li>
                <li>
                  <Link href="/bookmarks" className="hover:text-[#14111d]">
                    Bookmark Saya
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-[#d5dbe5] pt-6 text-xs text-[#524e5e] sm:flex-row">
          <p>© {year} KUMERU — Event Discovery Platform.</p>
          <p>Informasi harga & pendaftaran mengarah ke penyelenggara resmi masing-masing event.</p>
        </div>
      </div>
    </footer>
  );
}
