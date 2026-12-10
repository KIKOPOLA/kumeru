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
    <header className="sticky top-0 z-40 border-b border-[#e4e1d8] bg-[#faf9f6]/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <BrandLogo size={34} />
          <Suspense
            fallback={
              <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1.5">
                <Link href="/" className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#524e5e]">
                  Beranda
                </Link>
                <Link href="/events" className="rounded-lg px-3 py-1.5 text-sm font-medium text-[#524e5e]">
                  Jelajahi Event
                </Link>
              </nav>
            }
          >
            <TopNavLinks />
          </Suspense>
        </div>

        <Suspense
          fallback={
            <div className="flex items-center gap-2">
              <span className="h-9 w-20 animate-pulse rounded-lg bg-[#eae7de]" />
              <span className="h-9 w-24 animate-pulse rounded-lg bg-[#eae7de]" />
            </div>
          }
        >
          <AuthActions />
        </Suspense>
      </div>
    </header>
  );
}
