import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getOptionalUser } from "@/lib/auth";
import { BrandLogo } from "@/components/brand-logo";
import { RegisterForm } from "@/components/auth-forms";

export const metadata = {
  title: "Daftar Akun",
  description: "Buat akun KUMERU untuk menyimpan dan memantau event favoritmu.",
};

async function RegisterContent() {
  const user = await getOptionalUser();
  if (user) {
    redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
  }
  return <RegisterForm />;
}

export default function RegisterPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 sm:py-16">
      <div className="rounded-xl border border-[#e4e1d8] bg-white p-6 sm:p-8">
        <BrandLogo size={34} />
        <h1 className="mt-5 text-xl font-bold tracking-tight text-[#14111d]">
          Buat Akun KUMERU
        </h1>
        <p className="mt-1 text-sm text-[#524e5e]">
          Daftar gratis untuk menandai dan menyimpan jadwal event pilihanmu.
        </p>

        <div className="mt-6">
          <Suspense fallback={<div className="h-72 animate-pulse rounded-lg bg-[#f2f0ea]" />}>
            <RegisterContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
