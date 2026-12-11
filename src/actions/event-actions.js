"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actionError } from "@/lib/api";
import { assertAdmin } from "@/lib/auth";
import { createEvent, deleteEvent, setEventStatus, updateEvent } from "@/services/event-service";
import { deletePoster, savePoster } from "@/services/upload-service";
import { eventSchema, parseForm } from "@/utils/validation";

function readEventForm(formData) {
  return {
    title: String(formData.get("title") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    shortDescription: String(formData.get("shortDescription") ?? ""),
    description: String(formData.get("description") ?? ""),
    categoryId: String(formData.get("categoryId") ?? ""),
    organizer: String(formData.get("organizer") ?? ""),
    location: String(formData.get("location") ?? ""),
    startDate: String(formData.get("startDate") ?? ""),
    startTime: String(formData.get("startTime") ?? ""),
    endDate: String(formData.get("endDate") ?? ""),
    endTime: String(formData.get("endTime") ?? ""),
    type: String(formData.get("type") ?? "FREE"),
    price: String(formData.get("price") ?? ""),
    registrationUrl: String(formData.get("registrationUrl") ?? ""),
    status: String(formData.get("status") ?? "DRAFT"),
  };
}

function revalidateEvents(slug) {
  revalidatePath("/");
  revalidatePath("/events", "layout");
  if (slug) revalidatePath(`/events/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/events");
  revalidatePath("/dashboard");
  revalidatePath("/bookmarks");
}

export async function createEventAction(_prevState, formData) {
  const raw = readEventForm(formData);
  const parsed = parseForm(eventSchema, raw);
  if (parsed.errors) return { errors: parsed.errors, values: raw };

  let posterPath = null;
  try {
    await assertAdmin();
    const posterFile = formData.get("poster");
    posterPath = await savePoster(posterFile);
    if (!posterPath) {
      return { errors: { poster: "Poster event wajib diunggah (JPG, PNG, atau WebP maks 2 MB)." }, values: raw };
    }
    const created = await createEvent(parsed.data, posterPath);
    revalidateEvents(created.slug);
  } catch (error) {
    if (posterPath) await deletePoster(posterPath);
    return actionError(error, raw);
  }

  redirect("/admin/events?saved=created");
}

export async function updateEventAction(eventId, _prevState, formData) {
  const raw = readEventForm(formData);
  const parsed = parseForm(eventSchema, raw);
  if (parsed.errors) return { errors: parsed.errors, values: raw };

  let posterPath = null;
  try {
    await assertAdmin();
    const posterFile = formData.get("poster");
    posterPath = await savePoster(posterFile);
    const updated = await updateEvent(eventId, parsed.data, posterPath);
    revalidateEvents(updated.slug);
  } catch (error) {
    if (posterPath) await deletePoster(posterPath);
    return actionError(error, raw);
  }

  redirect("/admin/events?saved=updated");
}

export async function deleteEventAction(eventId) {
  try {
    await assertAdmin();
    await deleteEvent(eventId);
    revalidateEvents();
    return { success: "Event berhasil dihapus." };
  } catch (error) {
    return actionError(error);
  }
}

export async function toggleEventStatusAction(eventId, nextStatus) {
  if (nextStatus !== "DRAFT" && nextStatus !== "PUBLISHED") {
    return { error: "Status publikasi tidak valid." };
  }
  try {
    await assertAdmin();
    const updated = await setEventStatus(eventId, nextStatus);
    revalidateEvents(updated.slug);
    return {
      success: nextStatus === "PUBLISHED" ? "Event dipublikasikan." : "Event dikembalikan ke draft.",
    };
  } catch (error) {
    return actionError(error);
  }
}
