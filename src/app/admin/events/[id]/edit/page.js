import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { isDatabaseUnavailable } from "@/lib/db";
import { listCategories } from "@/services/category-service";
import { getEventById } from "@/services/event-service";
import { toWibInputs } from "@/utils/event";
import { DbUnavailableNotice } from "@/components/db-notice";
import { EventForm } from "@/components/event-form";

export const metadata = {
  title: "Edit Event — Admin",
};

async function EditEventContent({ paramsPromise }) {
  const { id } = await paramsPromise;
  let categories = [];
  let event = null;

  try {
    await requireAdmin();
    [categories, event] = await Promise.all([listCategories(), getEventById(id)]);
    if (!event) notFound();
  } catch (error) {
    if (isDatabaseUnavailable(error)) return <DbUnavailableNotice />;
    throw error;
  }

  const start = toWibInputs(event.startAt);
  const end = toWibInputs(event.endAt);

  const initialValues = {
    title: event.title,
    slug: event.slug,
    shortDescription: event.shortDescription,
    description: event.description,
    categoryId: event.categoryId,
    organizer: event.organizer,
    location: event.location,
    startDate: start.date,
    startTime: start.time,
    endDate: end.date,
    endTime: end.time,
    type: event.type,
    price: event.price ? String(event.price) : "",
    registrationUrl: event.registrationUrl,
    status: event.status,
  };

  return (
    <EventForm
      mode="edit"
      eventId={event.id}
      existingPoster={event.poster}
      categories={categories}
      initialValues={initialValues}
    />
  );
}

export default function EditEventPage({ params }) {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/events"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#524e5e] hover:text-[#14111d]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke daftar event
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#14111d]">Edit Event</h1>
      </div>

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-[#eae7de]" />}>
        <EditEventContent paramsPromise={params} />
      </Suspense>
    </div>
  );
}
