import { Suspense } from "react";
import { io } from "next/cache";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { isDatabaseUnavailable } from "@/lib/db";
import { listPublicCategories } from "@/services/category-service";
import { listUpcomingEvents } from "@/services/event-service";
import { DbUnavailableNotice } from "@/components/db-notice";
import { EventCard } from "@/components/event-card";
import { EventGridSkeleton } from "@/components/event-skeleton";

async function HomeDiscoverySection() {
  await io();
  let categories = [];
  let events = [];

  try {
    [categories, events] = await Promise.all([
      listPublicCategories(),
      listUpcomingEvents(6),
    ]);
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      return <DbUnavailableNotice />;
    }
    throw error;
  }

  return (
    <div className="space-y-12">
      {categories.length > 0 && (
        <section aria-labelledby="kategori-heading">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="kategori-heading" className="text-lg font-bold tracking-tight text-[#14111d]">
              Telusuri menurut kategori
            </h2>
            <Link
              href="/events"
              className="text-sm font-medium text-[#524e5e] hover:text-[#14111d]"
            >
              Semua kategori
            </Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/events?category=${encodeURIComponent(cat.slug)}`}
                className="btn-press inline-flex items-center gap-2 rounded-lg border border-[#cfd7e3] bg-white px-3.5 py-2 text-sm font-medium text-[#121521] transition-all hover:border-[#121521]"
              >
                <span>{cat.name}</span>
                <span className="rounded bg-[#e4e9f1] px-1.5 py-0.5 font-mono text-xs text-[#4b5568] tabular">
                  {cat._count.events}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="terdekat-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="terdekat-heading" className="text-xl font-bold tracking-tight text-[#14111d] sm:text-2xl">
              Agenda terdekat
            </h2>
            <p className="mt-1 text-sm text-[#524e5e]">
              Event publik yang siap diikuti dalam waktu dekat.
            </p>
          </div>
          <Link
            href="/events"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#d94e16] hover:text-[#bd400e]"
          >
            Lihat seluruh event
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>

        {events.length === 0 ? (
          <div className="mt-6 rounded-xl border border-[#d5dbe5] bg-white p-8 text-center">
            <p className="text-base font-semibold text-[#14111d]">Belum ada agenda mendatang</p>
            <p className="mt-1 text-sm text-[#524e5e]">
              Cek seluruh arsip event atau kembali lagi nanti untuk jadwal terbaru.
            </p>
            <Link
              href="/events"
              className="mt-4 inline-flex h-9 items-center rounded-lg bg-[#14111d] px-4 text-sm font-medium text-white hover:bg-[#2a243b]"
            >
              Buka Katalog Event
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event, index) => (
              <EventCard key={event.id} event={event} eager={index < 3} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function HomePage() {
  return (
    <div>
      <section className="border-b border-[#251f3d] bg-[#161229] text-[#eef1f6]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
              Temukan agenda teknologi, kreatif, workshop, dan musik di sekitarmu.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#cfd3e3]">
              KUMERU mengumpulkan informasi seminar, konferensi, bootcamp, dan kegiatan komunitas dalam satu direktori yang rapi — lengkap dengan jadwal, biaya, dan informasi pendaftaran resmi.
            </p>

            <form
              method="GET"
              action="/events"
              className="mt-8 flex flex-col gap-2.5 sm:flex-row"
            >
              <div className="relative flex-1">
                <label htmlFor="hero-search" className="sr-only">
                  Cari event
                </label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6d6978]"
                  aria-hidden="true"
                />
                <input
                  id="hero-search"
                  name="q"
                  type="search"
                  placeholder="Cari topik, nama acara, atau kota (mis. Surabaya, Online)..."
                  className="h-12 w-full rounded-lg border border-[#32294a] bg-white pl-10 pr-4 text-sm text-[#121521] placeholder:text-[#6d6978] focus:border-[#d94e16] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#d94e16] px-6 text-sm font-semibold text-white hover:bg-[#bd400e]"
              >
                Cari Event
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#bdb5ce]">
              <span>Filter cepat:</span>
              <Link
                href="/events?type=FREE"
                className="btn-press rounded-md border border-[#352d52] bg-[#211b3b] px-2.5 py-1 text-[#eef1f6] hover:border-[#d94e16]"
              >
                Event Gratis
              </Link>
              <Link
                href="/events?q=Surabaya"
                className="btn-press rounded-md border border-[#352d52] bg-[#211b3b] px-2.5 py-1 text-[#eef1f6] hover:border-[#d94e16]"
              >
                Surabaya
              </Link>
              <Link
                href="/events?q=Online"
                className="btn-press rounded-md border border-[#352d52] bg-[#211b3b] px-2.5 py-1 text-[#eef1f6] hover:border-[#d94e16]"
              >
                Online
              </Link>
              <Link
                href="/events?date=upcoming"
                className="btn-press rounded-md border border-[#352d52] bg-[#211b3b] px-2.5 py-1 text-[#eef1f6] hover:border-[#d94e16]"
              >
                Akan Datang
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <Suspense fallback={<EventGridSkeleton count={6} />}>
          <HomeDiscoverySection />
        </Suspense>
      </div>
    </div>
  );
}
