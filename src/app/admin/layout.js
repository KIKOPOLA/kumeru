import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarPlus, FolderKanban, LayoutDashboard, ListFilter, LogOut, Users } from "lucide-react";
import { logoutAction } from "@/actions/auth-actions";
import { BrandLogo } from "@/components/brand-logo";
import { WorkspaceNavLink } from "@/components/nav-links";

const NAV_ITEMS = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard, exact: true },
  { href: "/admin/events", label: "Kelola Event", icon: ListFilter, exact: true },
  { href: "/admin/events/new", label: "Buat Event", icon: CalendarPlus, exact: true },
  { href: "/admin/categories", label: "Kategori", icon: FolderKanban, exact: true },
  { href: "/admin/users", label: "Pengguna", icon: Users, exact: true },
];

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#faf9f6]">
      <aside className="border-b border-[#e4e1d8] bg-white lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex h-16 items-center justify-between border-b border-[#e4e1d8] px-5">
          <BrandLogo size={30} />
          <span className="rounded-md bg-[#f4f1fe] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#4d29cc]">
            ADMIN
          </span>
        </div>

        <nav aria-label="Menu Admin" className="flex gap-1.5 overflow-x-auto p-3 lg:flex-col">
          <Suspense fallback={<div className="h-44 animate-pulse rounded-lg bg-[#f2f0ea]" />}>
            {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => (
              <WorkspaceNavLink key={href} href={href} exact={exact}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </WorkspaceNavLink>
            ))}
          </Suspense>
        </nav>

        <div className="hidden lg:block border-t border-[#e4e1d8] p-3 space-y-1">
          <Link
            href="/"
            className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-[#524e5e] transition-colors hover:bg-[#f2f0ea] hover:text-[#14111d]"
          >
            <span>Lihat Situs Publik</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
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
        <header className="flex h-14 items-center justify-between border-b border-[#e4e1d8] bg-white px-4 sm:px-8 lg:hidden">
          <Link href="/" className="text-xs font-semibold text-[#524e5e] hover:text-[#14111d]">
            ← Situs Publik
          </Link>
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
