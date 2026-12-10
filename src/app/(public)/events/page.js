import { Suspense } from "react";
import Link from "next/link";
import { isDatabaseUnavailable } from "@/lib/db";
import { listCategories } from "@/services/category-service";
import { listPublicEvents } from "@/services/event-service";
import { eventQuerySchema } from "@/utils/validation";
import { DbUnavailableNotice } from "@/components/db-notice";
import { EventCard } from "@/components/event-card";
import { EventFilters } from "@/components/event-filters";
import { EventGridSkeleton } from "@/components/event-skeleton";
import { Pagination } from "@/components/pagination";

export const metadata = {
  title: "Jelajahi Event",
  description: "Cari dan saring event berdasarkan kata kunci, kategori, tanggal, dan biaya di KUMERU.",
};

async function ExploreContent({ searchParamsPromise }) {
  const rawParams = await searchParamsPromise;
  const query = eventQuerySchema.parse(rawParams ?? {});

  let categories = [];
  let result = { events: [], total: 0, page: 1, totalPages: 1 };

  try {
    [categories, result] = await Promise.all([
      listCategories(),
      listPublicEvents(query),
    ]);
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      return (
        <div className="space-y-6">
          <EventFilters key={JSON.stringify(query)} categories={[]} query={query} />
          <DbUnavailableNotice />
        </div>
      );
    }
    throw error;
  }

  return (
    <div className="space-y-6">
      <EventFilters key={JSON.stringify(query)} categories={categories} query={query} />

      <div className="flex items-center justify-between text-sm text-[#524e5e]">
        <p className="tabular">
          Menampilkan <span className="font-semibold text-[#14111d]">{result.events.length}</span> dari{" "}
          <span className="font-semibold text-[#14111d]">{result.total}</span> event
        </p>
      </div>

      {result.events.length === 0 ? (
        <div className="rounded-xl border border-[#e4e1d8] bg-white p-10 text-center">
          <h2 className="text-base font-semibold text-[#14111d]">
            Tidak ada event yang cocok dengan pencarianmu
          </h2>
          <p className="mt-1 text-sm text-[#524e5e]">
            Coba gunakan kata kunci yang lebih umum atau hapus sebagian filter aktif.
          </p>
          <Link
            href="/events"
            className="mt-4 inline-flex h-9 items-center rounded-lg bg-[#14111d] px-4 text-sm font-medium text-white hover:bg-[#2a243b]"
          >
            Tampilkan Semua Event
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.events.map((event, index) => (
              <EventCard key={event.id} event={event} eager={index < 3} />
            ))}
          </div>
          <Pagination
            basePath="/events"
            searchParams={rawParams}
            page={result.page}
            totalPages={result.totalPages}
          />
        </>
      )}
    </div>
  );
}

export default function ExploreEventsPage({ searchParams }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[#14111d] sm:text-3xl">
          Jelajahi Event
        </h1>
        <p className="mt-1 text-sm text-[#524e5e]">
          Temukan kegiatan sesuai minat, kategori, jadwal, dan anggaranmu.
        </p>
      </div>

      <Suspense fallback={<EventGridSkeleton count={6} />}>
        <ExploreContent searchParamsPromise={searchParams} />
      </Suspense>
    </div>
  );
}
