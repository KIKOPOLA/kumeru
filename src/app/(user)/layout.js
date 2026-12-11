import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getOptionalUser } from "@/lib/auth";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { UserWorkspaceNav } from "@/components/nav-links";
import { WhatsAppAdminButton } from "@/components/whatsapp-admin-button";

async function AdminUserGuard() {
  const user = await getOptionalUser();
  if (user?.role === "ADMIN") redirect("/admin");
  return null;
}

export default function UserLayout({ children }) {
  return (
    <>
      <Suspense fallback={null}>
        <AdminUserGuard />
      </Suspense>
      <Navbar />
      <div className="border-b border-[#cfd7e3] bg-white">
        <div className="mx-auto flex max-w-6xl items-center overflow-x-auto px-4 py-2.5 sm:px-6">
          <Suspense fallback={<div className="h-9 w-64 animate-pulse rounded-lg bg-[#dde3ec]" />}>
            <UserWorkspaceNav />
          </Suspense>
        </div>
      </div>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      <Footer />
      <WhatsAppAdminButton />
    </>
  );
}
