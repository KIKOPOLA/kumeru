"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import { SelectMenu } from "@/components/ui/select-menu";

const TYPE_OPTIONS = [
  { value: "", label: "Gratis & Berbayar" },
  { value: "FREE", label: "Gratis (FREE)" },
  { value: "PAID", label: "Berbayar (PAID)" },
];

const DATE_OPTIONS = [
  { value: "", label: "Semua Tanggal" },
  { value: "upcoming", label: "Akan Datang" },
  { value: "today", label: "Hari Ini" },
  { value: "week", label: "7 Hari ke Depan" },
  { value: "month", label: "30 Hari ke Depan" },
  { value: "past", label: "Sudah Berakhir" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Terbaru Ditambahkan" },
  { value: "soonest", label: "Waktu Terdekat" },
];

export function EventFilters({ categories = [], query = {} }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [q, setQ] = useState(query.q ?? "");
  const [category, setCategory] = useState(query.category ?? "");
  const [type, setType] = useState(query.type ?? "");
  const [date, setDate] = useState(query.date ?? "");
  const [sort, setSort] = useState(query.sort ?? "newest");

  const categoryOptions = [
    { value: "", label: "Semua Kategori" },
    ...categories.map((cat) => ({ value: cat.slug, label: cat.name })),
  ];

  const hasActiveFilter = Boolean(q || category || type || date || (sort && sort !== "newest"));

  function pushFilters(nextState) {
    const params = new URLSearchParams();
    if (nextState.q?.trim()) params.set("q", nextState.q.trim());
    if (nextState.category) params.set("category", nextState.category);
    if (nextState.type) params.set("type", nextState.type);
    if (nextState.date) params.set("date", nextState.date);
    if (nextState.sort && nextState.sort !== "newest") params.set("sort", nextState.sort);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/events?${qs}` : "/events");
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    pushFilters({ q, category, type, date, sort });
  }

  function handleReset() {
    setQ("");
    setCategory("");
    setType("");
    setDate("");
    setSort("newest");
    startTransition(() => {
      router.push("/events");
    });
  }

  return (
    <form onSubmit={handleSubmit} method="GET" action="/events" className="rounded-xl border border-[#e4e1d8] bg-white p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative lg:col-span-4">
          <label htmlFor="filter-q" className="sr-only">
            Cari event
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#524e5e]"
            aria-hidden="true"
          />
          <input
            id="filter-q"
            name="q"
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari judul, penyelenggara, atau kota..."
            className="input-field h-10 w-full rounded-lg pl-9 pr-8 text-sm placeholder:text-[#6d6978]"
          />
          {q && (
            <button
              type="button"
              aria-label="Bersihkan kata kunci"
              onClick={() => {
                setQ("");
                pushFilters({ q: "", category, type, date, sort });
              }}
              className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[#6d6978] hover:bg-[#f2f0ea] hover:text-[#14111d]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="lg:col-span-2">
          <SelectMenu
            name="category"
            ariaLabel="Filter kategori"
            tone="subtle"
            value={category}
            options={categoryOptions}
            onChange={(val) => {
              setCategory(val);
              pushFilters({ q, category: val, type, date, sort });
            }}
          />
        </div>

        <div className="lg:col-span-2">
          <SelectMenu
            name="type"
            ariaLabel="Filter biaya"
            tone="subtle"
            value={type}
            options={TYPE_OPTIONS}
            onChange={(val) => {
              setType(val);
              pushFilters({ q, category, type: val, date, sort });
            }}
          />
        </div>

        <div className="lg:col-span-2">
          <SelectMenu
            name="date"
            ariaLabel="Filter tanggal"
            tone="subtle"
            value={date}
            options={DATE_OPTIONS}
            onChange={(val) => {
              setDate(val);
              pushFilters({ q, category, type, date: val, sort });
            }}
          />
        </div>

        <div className="lg:col-span-2">
          <SelectMenu
            name="sort"
            ariaLabel="Urutkan event"
            tone="subtle"
            value={sort}
            options={SORT_OPTIONS}
            onChange={(val) => {
              setSort(val);
              pushFilters({ q, category, type, date, sort: val });
            }}
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#14111d] px-4 text-sm font-medium text-white hover:bg-[#2a243b] disabled:opacity-65"
          >
            {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            Cari Event
          </button>
          {hasActiveFilter && (
            <Link
              href="/events"
              onClick={(e) => {
                e.preventDefault();
                handleReset();
              }}
              className="btn-press inline-flex h-9 items-center gap-1 rounded-lg border border-[#cbc6b9] bg-white px-3 text-sm font-medium text-[#524e5e] transition-colors hover:border-[#9e9788] hover:bg-[#f2f0ea] hover:text-[#14111d]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Filter
            </Link>
          )}
        </div>

        {isPending && (
          <span className="text-xs font-medium text-[#524e5e]">Memperbarui daftar event...</span>
        )}
      </div>
    </form>
  );
}
