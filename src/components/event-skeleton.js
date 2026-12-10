export function EventGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col overflow-hidden rounded-xl border border-[#e4e1d8] bg-white"
        >
          <div className="aspect-[4/5] w-full animate-pulse bg-[#eae7de]" />
          <div className="space-y-2.5 p-4">
            <div className="flex justify-between">
              <div className="h-4 w-20 animate-pulse rounded bg-[#eae7de]" />
              <div className="h-4 w-16 animate-pulse rounded bg-[#eae7de]" />
            </div>
            <div className="h-5 w-4/5 animate-pulse rounded bg-[#eae7de]" />
            <div className="h-4 w-full animate-pulse rounded bg-[#eae7de]" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-[#eae7de]" />
          </div>
        </div>
      ))}
    </div>
  );
}
