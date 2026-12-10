"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import { SelectMenu } from "@/components/ui/select-menu";

const STATUS_OPTIONS = [
  { value: "", label: "Semua Status" },
  { value: "PUBLISHED", label: "Published" },
  { value: "DRAFT", label: "Draft" },
];

export function AdminEventsFilter({ initialQ = "", initialStatus = "" }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [q, setQ] = useState(initialQ);
  const [status, setStatus] = useState(initialStatus);

  function pushQuery(nextQ, nextStatus) {
    const params = new URLSearchParams();
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextStatus) params.set("status", nextStatus);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/admin/events?${qs}` : "/admin/events");
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        pushQuery(q, status);
      }}
      method="GET"
      action="/admin/events"
      className="flex flex-col gap-3 sm:flex-row sm:items-center"
    >
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#524e5e]"
          aria-hidden="true"
        />
        <input
          name="q"
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari judul event..."
          className="input-field h-10 w-full rounded-lg pl-9 pr-8 text-sm placeholder:text-[#6d6978]"
        />
        {q && (
          <button
            type="button"
            aria-label="Hapus pencarian"
            onClick={() => {
              setQ("");
              pushQuery("", status);
            }}
            className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[#6d6978] hover:bg-[#f2f0ea] hover:text-[#14111d]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="sm:w-48">
        <SelectMenu
          name="status"
          ariaLabel="Filter status publikasi"
          value={status}
          options={STATUS_OPTIONS}
          onChange={(val) => {
            setStatus(val);
            pushQuery(q, val);
          }}
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#14111d] px-4 text-sm font-medium text-white hover:bg-[#2a243b] disabled:opacity-65"
      >
        {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
        Saring
      </button>

      {(q || status) && (
        <button
          type="button"
          onClick={() => {
            setQ("");
            setStatus("");
            pushQuery("", "");
          }}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1 rounded-lg border border-[#cbc6b9] bg-white px-3 text-sm font-medium text-[#524e5e] hover:border-[#9e9788] hover:bg-[#f2f0ea] hover:text-[#14111d]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      )}
    </form>
  );
}
