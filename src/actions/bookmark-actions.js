"use server";

import { revalidatePath } from "next/cache";
import { actionError } from "@/lib/api";
import { assertUser } from "@/lib/auth";
import { addBookmark, removeBookmark } from "@/services/bookmark-service";

export async function toggleBookmarkAction(eventId, shouldBookmark) {
  if (!eventId || typeof eventId !== "string") {
    return { error: "ID event tidak valid." };
  }
  try {
    const user = await assertUser();
    if (shouldBookmark) {
      await addBookmark(user.id, eventId);
    } else {
      await removeBookmark(user.id, eventId);
    }
    revalidatePath("/dashboard");
    revalidatePath("/bookmarks");
    revalidatePath("/events");
    return {
      success: shouldBookmark ? "Event disimpan ke bookmark." : "Bookmark dihapus.",
      bookmarked: Boolean(shouldBookmark),
    };
  } catch (error) {
    return actionError(error);
  }
}
