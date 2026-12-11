"use client";

import { useCallback, useLayoutEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import { SelectMenu } from "@/components/ui/select-menu";

const TYPE_TABS = [
  { value: "", label: "Semua Biaya" },
  { value: "FREE", label: "Gratis" },
  { value: "PAID", label: "Berbayar" },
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

const SEG_TRANSITION =
  "transform 280ms cubic-bezier(0.22, 1, 0.36, 1), width 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease";

export function EventFilters({ categories = [], query = {} }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const queryKey = `${query.q ?? ""}|${query.category ?? ""}|${query.type ?? ""}|${query.date ?? ""}|${query.sort ?? "newest"}`;
  const [prevQueryKey, setPrevQueryKey] = useState(queryKey);
  const [q, setQ] = useState(query.q ?? "");
  const [category, setCategory] = useState(query.category ?? "");
  const [type, setType] = useState(query.type ?? "");
  const [date, setDate] = useState(query.date ?? "");
  const [sort, setSort] = useState(query.sort ?? "newest");

  if (queryKey !== prevQueryKey) {
    setPrevQueryKey(queryKey);
    setQ(query.q ?? "");
    setCategory(query.category ?? "");
    setType(query.type ?? "");
    setDate(query.date ?? "");
    setSort(query.sort ?? "newest");
  }

  const segRef = useRef(null);
  const segPillRef = useRef(null);

  const updateSegPill = useCallback(() => {
    const container = segRef.current;
    const pillEl = segPillRef.current;
    if (!container || !pillEl) return;
    const active = container.querySelector('[data-active="true"]');
    if (!active) return;
    pillEl.style.transform = `translate3d(${active.offsetLeft}px, 0, 0)`;
    pillEl.style.width = `${active.offsetWidth}px`;
    pillEl.style.opacity = "1";
  }, []);

  useLayoutEffect(() => {
    updateSegPill();
  }, [type, updateSegPill]);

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
    <form onSubmit={handleSubmit} method="GET" action="/events" className="rounded-xl border border-[#cfd7e3] bg-white p-4 sm:p-5">
      <input type="hidden" name="type" value={type} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative lg:col-span-5">
          <label htmlFor="filter-q" className="sr-only">
            Cari event
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4b5568]"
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
              className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[#6d6978] hover:bg-[#e4e9f1] hover:text-[#121521]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="lg:col-span-3">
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

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-[#e4e9f1] pt-3.5">
        <div
          ref={segRef}
          role="group"
          aria-label="Filter biaya event"
          className="relative inline-flex items-center rounded-lg border border-[#cfd7e3] bg-[#eef1f6] p-1"
        >
          <span
            ref={segPillRef}
            aria-hidden="true"
            style={{ opacity: 0, transition: SEG_TRANSITION }}
            className="pointer-events-none absolute bottom-1 left-0 top-1 z-0 rounded-md bg-[#121521] shadow-xs"
          />
          {TYPE_TABS.map((tab) => {
            const active = type === tab.value;
            return (
              <button
                key={tab.value || "all"}
                type="button"
                data-active={active ? "true" : "false"}
                aria-pressed={active}
                onClick={() => {
                  setType(tab.value);
                  pushFilters({ q, category, type: tab.value, date, sort });
                }}
                className={`relative z-10 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors duration-200 ${
                  active ? "text-white" : "text-[#4b5568] hover:text-[#121521]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPending && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4b5568]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Memperbarui...
            </span>
          )}
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#121521] px-4 text-sm font-medium text-white hover:bg-[#252a3f] disabled:opacity-65"
          >
            Cari Event
          </button>
          {hasActiveFilter && (
            <Link
              href="/events"
              onClick={(e) => {
                e.preventDefault();
                handleReset();
              }}
              className="btn-press inline-flex h-9 items-center gap-1 rounded-lg border border-[#b4bfd0] bg-white px-3 text-sm font-medium text-[#4b5568] hover:bg-[#e4e9f1] hover:text-[#121521]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </Link>
          )}
        </div>
      </div>
    </form>
  );
}
