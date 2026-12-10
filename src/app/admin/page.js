import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, CalendarPlus, FolderKanban } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { isDatabaseUnavailable } from "@/lib/db";
import { getAdminStats } from "@/services/event-service";
import { formatPrice, formatShortDate } from "@/utils/event";
import { DbUnavailableNotice } from "@/components/db-notice";

export const metadata = {
  title: "Dashboard Admin",
};

async function AdminDashboardContent() {
  let admin;
  let stats;

  try {
    admin = await requireAdmin();
    stats = await getAdminStats();
  } catch (error) {
    if (isDatabaseUnavailable(error)) return <DbUnavailableNotice />;
    throw error;
  }

  const statItems = [
    { label: "Total Event", value: stats.total, note: "Seluruh data event" },
    { label: "Published", value: stats.published, note: "Tampil ke publik" },
    { label: "Draft", value: stats.draft, note: "Belum dipublikasikan" },
    { label: "Pengguna", value: stats.users, note: "Akun role USER" },
    { label: "Event Gratis", value: stats.free, note: "Tipe FREE (Rp0)" },
    { label: "Event Berbayar", value: stats.paid, note: "Tipe PAID (> Rp0)" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#14111d]">Ringkasan Admin</h1>
          <p className="mt-1 text-sm text-[#524e5e]">
            Masuk sebagai <span className="font-semibold text-[#14111d]">{admin.name}</span> ({admin.email})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/categories"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#cbc6b9] bg-white px-4 text-sm font-medium text-[#14111d] hover:bg-[#f2f0ea]"
          >
            <FolderKanban className="h-4 w-4 text-[#524e5e]" aria-hidden="true" />
            Kelola Kategori
          </Link>
          <Link
            href="/admin/events/new"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#d94e16] px-4 text-sm font-semibold text-white hover:bg-[#bd400e]"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            Buat Event Baru
          </Link>
        </div>
      </div>

      <section aria-label="Statistik Aplikasi" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {statItems.map((item) => (
          <div key={item.label} className="rounded-xl border border-[#e4e1d8] bg-white p-4">
            <p className="text-xs font-medium text-[#524e5e]">{item.label}</p>
            <p className="mt-2 text-2xl font-bold text-[#14111d] tabular">{item.value}</p>
            <p className="mt-1 text-[11px] text-[#6d6978]">{item.note}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="terbaru-admin" className="rounded-xl border border-[#e4e1d8] bg-white">
        <div className="flex items-center justify-between border-b border-[#e4e1d8] px-5 py-4">
          <h2 id="terbaru-admin" className="text-base font-bold text-[#14111d]">
            Event Terbaru Ditambahkan
          </h2>
          <Link
            href="/admin/events"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#d94e16] hover:text-[#bd400e]"
          >
            Kelola semua
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {stats.latest.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#524e5e]">
            Belum ada event di database. Klik &ldquo;Buat Event Baru&rdquo; untuk memulai.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e4e1d8] bg-[#faf9f6] text-xs font-semibold text-[#524e5e]">
                <tr>
                  <th className="px-5 py-3">Judul Event</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Biaya</th>
                  <th className="px-5 py-3">Jadwal Mulai</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efede6]">
                {stats.latest.map((ev) => (
                  <tr key={ev.id} className="hover:bg-[#faf9f6]">
                    <td className="px-5 py-3.5 font-medium text-[#14111d]">{ev.title}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold ${
                          ev.status === "PUBLISHED"
                            ? "bg-[#eef7f1] text-[#146c43]"
                            : "bg-[#f2f0ea] text-[#524e5e]"
                        }`}
                      >
                        {ev.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 tabular">{formatPrice(ev)}</td>
                    <td className="px-5 py-3.5 text-[#524e5e] tabular">{formatShortDate(ev.startAt)}</td>
                    <td className="px-5 py-3.5 text-right space-x-3">
                      {ev.status === "PUBLISHED" && (
                        <Link
                          href={`/events/${ev.slug}`}
                          className="text-xs font-medium text-[#524e5e] hover:text-[#14111d]"
                        >
                          Lihat
                        </Link>
                      )}
                      <Link
                        href={`/admin/events/${ev.id}/edit`}
                        className="text-xs font-semibold text-[#d94e16] hover:text-[#bd400e]"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<div className="h-80 animate-pulse rounded-xl bg-[#eae7de]" />}>
      <AdminDashboardContent />
    </Suspense>
  );
}
