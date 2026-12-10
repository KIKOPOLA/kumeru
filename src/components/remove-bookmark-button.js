"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { toggleBookmarkAction } from "@/actions/bookmark-actions";

export function RemoveBookmarkButton({ eventId, eventTitle }) {
  const [isPending, startTransition] = useTransition();

  function handleRemove() {
    startTransition(async () => {
      const result = await toggleBookmarkAction(eventId, false);
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success(`"${eventTitle}" dihapus dari bookmark.`);
      }
    });
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleRemove}
      className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-[#e4e1d8] bg-[#faf9f6] px-3 text-xs font-medium text-[#524e5e] transition-colors hover:border-[#efc2c2] hover:bg-[#fff2f2] hover:text-[#c62828] disabled:opacity-50"
    >
      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
      {isPending ? "Menghapus..." : "Hapus dari Bookmark"}
    </button>
  );
}
