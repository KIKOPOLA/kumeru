import { Suspense } from "react";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { isDatabaseUnavailable } from "@/lib/db";
import { listBookmarks } from "@/services/bookmark-service";
import { DbUnavailableNotice } from "@/components/db-notice";
import { EventCard } from "@/components/event-card";
import { EventGridSkeleton } from "@/components/event-skeleton";
import { RemoveBookmarkButton } from "@/components/remove-bookmark-button";

export const metadata = {
  title: "Bookmark Saya",
};

async function BookmarksContent() {
  let bookmarks = [];
  try {
    const user = await requireUser("/bookmarks");
    bookmarks = await listBookmarks(user.id);
  } catch (error) {
    if (isDatabaseUnavailable(error)) return <DbUnavailableNotice />;
    throw error;
  }

  if (bookmarks.length === 0) {
    return (
      <div className="rounded-xl border border-[#e4e1d8] bg-white p-10 text-center">
        <h2 className="text-base font-semibold text-[#14111d]">Daftar bookmark masih kosong</h2>
        <p className="mt-1 text-sm text-[#524e5e]">
          Klik tombol &ldquo;Simpan Bookmark&rdquo; pada halaman detail event untuk menyimpannya di sini.
        </p>
        <Link
          href="/events"
          className="mt-4 inline-flex h-9 items-center rounded-lg bg-[#d94e16] px-4 text-sm font-semibold text-white hover:bg-[#bd400e]"
        >
          Cari Event Sekarang
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {bookmarks.map((event, index) => (
        <div key={event.id} className="flex flex-col gap-2">
          <EventCard event={event} eager={index < 3} />
          <RemoveBookmarkButton eventId={event.id} eventTitle={event.title} />
        </div>
      ))}
    </div>
  );
}

export default function MyBookmarksPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#14111d]">Bookmark Saya</h1>
        <p className="mt-1 text-sm text-[#524e5e]">
          Event publik yang kamu simpan untuk diikuti atau ditinjau kembali.
        </p>
      </div>

      <Suspense fallback={<EventGridSkeleton count={3} />}>
        <BookmarksContent />
      </Suspense>
    </div>
  );
}
