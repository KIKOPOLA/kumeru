"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";
import { toggleBookmarkAction } from "@/actions/bookmark-actions";

export function BookmarkButton({ eventId, eventSlug, initialBookmarked, isAuthenticated }) {
  const router = useRouter();
  const [bookmarked, setBookmarked] = useState(Boolean(initialBookmarked));
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (!isAuthenticated) {
      toast("Masuk ke akunmu untuk menyimpan bookmark.");
      router.push(`/login?next=${encodeURIComponent(`/events/${eventSlug}`)}`);
      return;
    }

    const next = !bookmarked;
    setBookmarked(next);
    startTransition(async () => {
      const result = await toggleBookmarkAction(eventId, next);
      if (result?.error) {
        setBookmarked(!next);
        toast.error(result.error);
      } else {
        toast.success(result.success);
      }
    });
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleClick}
      aria-pressed={bookmarked}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold transition-colors disabled:opacity-60 ${
        bookmarked
          ? "border-[#14111d] bg-[#14111d] text-white hover:bg-[#2a243b]"
          : "border-[#cbc6b9] bg-white text-[#14111d] hover:bg-[#f2f0ea]"
      }`}
    >
      <Bookmark className={`h-4 w-4 ${bookmarked ? "fill-current" : ""}`} aria-hidden="true" />
      {bookmarked ? "Tersimpan di Bookmark" : "Simpan Bookmark"}
    </button>
  );
}
