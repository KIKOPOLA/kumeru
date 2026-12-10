import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { isDatabaseUnavailable } from "@/lib/db";
import { listUsers } from "@/services/user-service";
import { formatShortDate } from "@/utils/event";
import { DbUnavailableNotice } from "@/components/db-notice";
import { Pagination } from "@/components/pagination";

export const metadata = {
  title: "Data Pengguna — Admin",
};

async function UsersContent({ searchParamsPromise }) {
  const sp = (await searchParamsPromise) ?? {};
  const page = Math.max(1, Number(sp.page) || 1);

  let result;
  try {
    await requireAdmin();
    result = await listUsers({ page });
  } catch (error) {
    if (isDatabaseUnavailable(error)) return <DbUnavailableNotice />;
    throw error;
  }

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-xl border border-[#e4e1d8] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#e4e1d8] bg-[#faf9f6] text-xs font-semibold text-[#524e5e]">
              <tr>
                <th className="px-5 py-3">Nama</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Bookmark</th>
                <th className="px-5 py-3">Terdaftar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efede6]">
              {result.users.map((u) => (
                <tr key={u.id} className="hover:bg-[#faf9f6]">
                  <td className="px-5 py-3.5 font-medium text-[#14111d]">{u.name}</td>
                  <td className="px-5 py-3.5 text-[#524e5e]">{u.email}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${
                        u.role === "ADMIN"
                          ? "bg-[#f4f1fe] text-[#4d29cc]"
                          : "bg-[#f2f0ea] text-[#14111d]"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[#524e5e] tabular">{u._count.bookmarks}</td>
                  <td className="px-5 py-3.5 text-[#524e5e] tabular">{formatShortDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination
        basePath="/admin/users"
        searchParams={sp}
        page={result.page}
        totalPages={result.totalPages}
      />
    </div>
  );
}

export default function AdminUsersPage({ searchParams }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#14111d]">Data Pengguna</h1>
        <p className="mt-1 text-sm text-[#524e5e]">
          Daftar akun terdaftar beserta peran dan jumlah bookmark tersimpan.
        </p>
      </div>

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-[#eae7de]" />}>
        <UsersContent searchParamsPromise={searchParams} />
      </Suspense>
    </div>
  );
}
