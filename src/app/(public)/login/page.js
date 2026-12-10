import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getOptionalUser } from "@/lib/auth";
import { BrandLogo } from "@/components/brand-logo";
import { LoginForm } from "@/components/auth-forms";

export const metadata = {
  title: "Masuk",
  description: "Masuk ke akun KUMERU untuk menyimpan bookmark dan mengelola profilmu.",
};

async function LoginContent({ searchParamsPromise }) {
  const [user, sp] = await Promise.all([getOptionalUser(), searchParamsPromise]);
  if (user) {
    redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
  }
  const nextPath = typeof sp?.next === "string" ? sp.next : "";
  return <LoginForm nextPath={nextPath} />;
}

export default function LoginPage({ searchParams }) {
  const isDev = process.env.NODE_ENV !== "production";

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 sm:py-16">
      <div className="rounded-xl border border-[#e4e1d8] bg-white p-6 sm:p-8">
        <BrandLogo size={34} />
        <h1 className="mt-5 text-xl font-bold tracking-tight text-[#14111d]">
          Masuk ke KUMERU
        </h1>
        <p className="mt-1 text-sm text-[#524e5e]">
          Akses bookmark tersimpan dan kelola akunmu.
        </p>

        <div className="mt-6">
          <Suspense fallback={<div className="h-56 animate-pulse rounded-lg bg-[#f2f0ea]" />}>
            <LoginContent searchParamsPromise={searchParams} />
          </Suspense>
        </div>

        {isDev && (
          <div className="mt-6 rounded-lg border border-[#e4e1d8] bg-[#faf9f6] p-3.5 text-xs text-[#524e5e]">
            <p className="font-semibold text-[#14111d]">Akun Demo (khusus development):</p>
            <p className="mt-1 font-mono">Admin: admin@kumeru.test / Admin123!</p>
            <p className="mt-0.5 font-mono">User: user@kumeru.test / User123!</p>
          </div>
        )}
      </div>
    </div>
  );
}
