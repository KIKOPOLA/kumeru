import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

function buildHref(basePath, searchParams, nextPage) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams ?? {})) {
    if (value && key !== "page") params.set(key, String(value));
  }
  if (nextPage > 1) params.set("page", String(nextPage));
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function Pagination({ basePath, searchParams, page, totalPages }) {
  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i += 1) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }

  return (
    <nav aria-label="Navigasi halaman" className="mt-10 flex items-center justify-between gap-3 border-t border-[#e4e1d8] pt-6">
      <p className="text-sm text-[#524e5e] tabular">
        Halaman <span className="font-semibold text-[#14111d]">{page}</span> dari{" "}
        <span className="font-semibold text-[#14111d]">{totalPages}</span>
      </p>
      <div className="flex items-center gap-1.5">
        {page > 1 ? (
          <Link
            href={buildHref(basePath, searchParams, page - 1)}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#cbc6b9] bg-white px-3 text-sm font-medium text-[#14111d] transition-colors hover:bg-[#f2f0ea]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Sebelumnya
          </Link>
        ) : (
          <span className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#e4e1d8] bg-[#f2f0ea] px-3 text-sm font-medium text-[#8b8696]">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Sebelumnya
          </span>
        )}

        <div className="hidden sm:flex items-center gap-1">
          {pages.map((item, idx) =>
            item === "..." ? (
              <span key={`gap-${idx}`} className="px-2 text-sm text-[#524e5e]">
                …
              </span>
            ) : (
              <Link
                key={item}
                href={buildHref(basePath, searchParams, item)}
                aria-current={item === page ? "page" : undefined}
                className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2.5 text-sm font-medium tabular transition-colors ${
                  item === page
                    ? "bg-[#14111d] text-white"
                    : "border border-[#e4e1d8] bg-white text-[#14111d] hover:bg-[#f2f0ea]"
                }`}
              >
                {item}
              </Link>
            )
          )}
        </div>

        {page < totalPages ? (
          <Link
            href={buildHref(basePath, searchParams, page + 1)}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#cbc6b9] bg-white px-3 text-sm font-medium text-[#14111d] transition-colors hover:bg-[#f2f0ea]"
          >
            Berikutnya
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : (
          <span className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#e4e1d8] bg-[#f2f0ea] px-3 text-sm font-medium text-[#8b8696]">
            Berikutnya
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  );
}
