import { Suspense } from "react";
import { Bookmark, LayoutDashboard, Settings } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { WorkspaceNavLink } from "@/components/nav-links";

export default function UserLayout({ children }) {
  return (
    <>
      <Navbar />
      <div className="border-b border-[#e4e1d8] bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-1.5 overflow-x-auto px-4 py-2.5 sm:px-6">
          <Suspense fallback={<div className="h-9 w-64 animate-pulse rounded-lg bg-[#f2f0ea]" />}>
            <WorkspaceNavLink href="/dashboard" exact>
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Dashboard
            </WorkspaceNavLink>
            <WorkspaceNavLink href="/bookmarks" exact>
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              Bookmark Saya
            </WorkspaceNavLink>
            <WorkspaceNavLink href="/profile" exact>
              <Settings className="h-4 w-4" aria-hidden="true" />
              Pengaturan Profil
            </WorkspaceNavLink>
          </Suspense>
        </div>
      </div>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      <Footer />
    </>
  );
}
