import { Suspense } from "react";
import Link from "next/link";
import { getOptionalUser } from "@/lib/auth";
import { BrandLogo } from "@/components/brand-logo";
import { TopNavLinks } from "@/components/nav-links";
import { NavbarUserSlot } from "@/components/navbar-client";

async function AuthActions() {
  const user = await getOptionalUser();
  return <NavbarUserSlot user={user} />;
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#cfd7e3] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-8">
        <div className="justify-self-start">
          <BrandLogo size={34} />
        </div>

        <div className="justify-self-center">
          <Suspense
            fallback={
              <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-1">
                <Link href="/" className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#4b5568]">
                  Beranda
                </Link>
                <Link href="/events" className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#4b5568]">
                  Jelajahi Event
                </Link>
                <Link href="/events?type=FREE" className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#4b5568]">
                  Event Gratis
                </Link>
                <Link href="/events?date=upcoming" className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#4b5568]">
                  Akan Datang
                </Link>
                <Link href="/events?type=PAID" className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#4b5568]">
                  Berbayar
                </Link>
              </nav>
            }
          >
            <TopNavLinks />
          </Suspense>
        </div>

        <div className="justify-self-end">
          <Suspense
            fallback={
              <div className="flex items-center gap-2">
                <span className="h-9 w-20 animate-pulse rounded-lg bg-[#dde3ec]" />
                <span className="h-9 w-24 animate-pulse rounded-lg bg-[#dde3ec]" />
              </div>
            }
          >
            <AuthActions />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
