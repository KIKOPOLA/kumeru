import { Suspense } from "react";
import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { isDatabaseUnavailable } from "@/lib/db";
import { listAdminEvents } from "@/services/event-service";
import { AdminEventRow } from "@/components/admin-event-row";
import { AdminEventsFilter } from "@/components/admin-events-filter";
import { DbUnavailableNotice } from "@/components/db-notice";
import { Pagination } from "@/components/pagination";

export const metadata = {
  title: "Kelola Event — Admin",
};

async function AdminEventsContent({ searchParamsPromise }) {
  const sp = (await searchParamsPromise) ?? {};
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const status = sp.status === "DRAFT" || sp.status === "PUBLISHED" ? sp.status : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const saved = sp.saved;

  let result;
  try {
    await requireAdmin();
    result = await listAdminEvents({ q, status, page });
  } catch (error) {
    if (isDatabaseUnavailable(error)) return <DbUnavailableNotice />;
    throw error;
  }

  return (
    <div className="space-y-6">
      {saved && (
        <div
          role="status"
          className="rounded-xl border border-[#c4e3cf] bg-[#eef7f1] px-4 py-3 text-sm font-medium text-[#146c43]"
        >
          {saved === "created" ? "Event baru berhasil disimpan." : "Perubahan event berhasil disimpan."}
        </div>
      )}

      <AdminEventsFilter key={`${q}:${status}`} initialQ={q} initialStatus={status} />

      <div className="overflow-hidden rounded-xl border border-[#d5dbe5] bg-white">
        {result.events.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-base font-semibold text-[#14111d]">Tidak ada event ditemukan</p>
            <p className="mt-1 text-sm text-[#524e5e]">
              Buat event baru atau sesuaikan kata kunci pencarian.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#d5dbe5] bg-[#eef1f6] text-xs font-semibold text-[#524e5e]">
                <tr>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Mulai</th>
                  <th className="px-4 py-3">Harga</th>
                  <th className="px-4 py-3">Status (Klik untuk ubah)</th>
                  <th className="px-4 py-3">Bookmark</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efede6]">
                {result.events.map((ev) => (
                  <AdminEventRow key={ev.id} event={ev} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination
        basePath="/admin/events"
        searchParams={sp}
        page={result.page}
        totalPages={result.totalPages}
      />
    </div>
  );
}

export default function AdminEventsPage({ searchParams }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#14111d]">Kelola Event</h1>
          <p className="mt-1 text-sm text-[#524e5e]">
            Buat, perbarui, ubah status draft/published, atau hapus event.
          </p>
        </div>
        <Link
          href="/admin/events/new"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#d94e16] px-4 text-sm font-semibold text-white hover:bg-[#bd400e]"
        >
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          Buat Event
        </Link>
      </div>

      <Suspense fallback={<div className="h-80 animate-pulse rounded-xl bg-[#dde3ec]" />}>
        <AdminEventsContent searchParamsPromise={searchParams} />
      </Suspense>
    </div>
  );
}
