import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getOptionalUser } from "@/lib/auth";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { WhatsAppAdminButton } from "@/components/whatsapp-admin-button";

async function AdminPublicGuard() {
  const user = await getOptionalUser();
  if (user?.role === "ADMIN") redirect("/admin");
  return null;
}

export default function PublicLayout({ children }) {
  return (
    <>
      <Suspense fallback={null}>
        <AdminPublicGuard />
      </Suspense>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppAdminButton />
    </>
  );
}
