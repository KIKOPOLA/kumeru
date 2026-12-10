import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, Settings, ShieldAlert } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { isDatabaseUnavailable } from "@/lib/db";
import { countBookmarks, listBookmarks } from "@/services/bookmark-service";
import { formatShortDate } from "@/utils/event";
import { DbUnavailableNotice } from "@/components/db-notice";
import { EventCard } from "@/components/event-card";
import { EventGridSkeleton } from "@/components/event-skeleton";

export const metadata = {
  title: "Dashboard Pengguna",
};

async function UserDashboardContent({ searchParamsPromise }) {
  let user;
  let totalBookmarks = 0;
  let bookmarks = [];
  let denied = false;

  try {
    const sp = await searchParamsPromise;
    denied = sp?.denied === "1";
    user = await requireUser("/dashboard");
    [totalBookmarks, bookmarks] = await Promise.all([
      countBookmarks(user.id),
      listBookmarks(user.id, 3),
    ]);
  } catch (error) {
    if (isDatabaseUnavailable(error)) return <DbUnavailableNotice />;
    throw error;
  }

  return (
    <div className="space-y-8">
      {denied && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-[#efc2c2] bg-[#fff2f2] px-4 py-3 text-sm text-[#a91f1f]"
        >
          <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Halaman tersebut hanya dapat diakses oleh Administrator.</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-[#e4e1d8] bg-white p-5 md:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-[#14111d]">{user.name}</h1>
              <p className="mt-0.5 text-sm text-[#524e5e]">{user.email}</p>
              <p className="mt-2 text-xs text-[#6d6978]">
                Terdaftar sejak {formatShortDate(user.createdAt)} · Role:{" "}
                <span className="font-semibold text-[#14111d]">{user.role}</span>
              </p>
            </div>
            <Link
              href="/profile"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cbc6b9] bg-white px-3.5 text-sm font-medium text-[#14111d] hover:bg-[#f2f0ea]"
            >
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              Edit Profil
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#e4e1d8] bg-white p-5">
          <div className="flex items-center justify-between text-sm text-[#524e5e]">
            <span>Event Tersimpan</span>
            <Bookmark className="h-4 w-4 text-[#d94e16]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold text-[#14111d] tabular">{totalBookmarks}</p>
          <Link
            href="/bookmarks"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#d94e16] hover:text-[#bd400e]"
          >
            Kelola semua bookmark
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <section aria-labelledby="bookmark-terbaru">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="bookmark-terbaru" className="text-lg font-bold text-[#14111d]">
            Bookmark Terbaru
          </h2>
          {totalBookmarks > 3 && (
            <Link href="/bookmarks" className="text-sm font-semibold text-[#d94e16] hover:text-[#bd400e]">
              Lihat semua ({totalBookmarks})
            </Link>
          )}
        </div>

        {bookmarks.length === 0 ? (
          <div className="mt-4 rounded-xl border border-[#e4e1d8] bg-white p-8 text-center">
            <p className="text-base font-semibold text-[#14111d]">Belum ada event yang disimpan</p>
            <p className="mt-1 text-sm text-[#524e5e]">
              Simpan event menarik agar jadwal dan tautan pendaftarannya mudah ditemukan kembali.
            </p>
            <Link
              href="/events"
              className="mt-4 inline-flex h-9 items-center rounded-lg bg-[#d94e16] px-4 text-sm font-semibold text-white hover:bg-[#bd400e]"
            >
              Jelajahi Event
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {bookmarks.map((event, index) => (
              <EventCard key={event.id} event={event} eager={index < 3} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function UserDashboardPage({ searchParams }) {
  return (
    <Suspense fallback={<EventGridSkeleton count={3} />}>
      <UserDashboardContent searchParamsPromise={searchParams} />
    </Suspense>
  );
}
