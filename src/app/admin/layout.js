import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { logoutAction } from "@/actions/auth-actions";
import { BrandLogo } from "@/components/brand-logo";
import { AdminSidebarNav } from "@/components/nav-links";

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#e8edf4]">
      <aside className="border-b border-[#cfd7e3] bg-white lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex h-16 items-center justify-between border-b border-[#cfd7e3] px-5">
          <BrandLogo size={30} href="/admin" />
          <span className="rounded-md bg-[#f4f1fe] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#4d29cc]">
            ADMIN
          </span>
        </div>

        <nav aria-label="Menu Admin" className="p-3">
          <Suspense fallback={<div className="h-44 animate-pulse rounded-lg bg-[#dde3ec]" />}>
            <AdminSidebarNav />
          </Suspense>
        </nav>

        <div className="hidden lg:block border-t border-[#cfd7e3] p-3">
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#c62828] hover:bg-[#fff2f2]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Keluar
            </button>
          </form>
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-[#cfd7e3] bg-white px-4 sm:px-8 lg:hidden">
          <span className="text-xs font-semibold text-[#4b5568]">Panel Admin</span>
          <form action={logoutAction}>
            <button type="submit" className="text-xs font-semibold text-[#c62828]">
              Keluar
            </button>
          </form>
        </header>
        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full">{children}</main>
      </div>
    </div>
  );
}
