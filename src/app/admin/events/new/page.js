import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { isDatabaseUnavailable } from "@/lib/db";
import { listCategories } from "@/services/category-service";
import { DbUnavailableNotice } from "@/components/db-notice";
import { EventForm } from "@/components/event-form";

export const metadata = {
  title: "Buat Event Baru — Admin",
};

async function NewEventContent() {
  let categories = [];
  try {
    await requireAdmin();
    categories = await listCategories();
  } catch (error) {
    if (isDatabaseUnavailable(error)) return <DbUnavailableNotice />;
    throw error;
  }

  return <EventForm mode="create" categories={categories} />;
}

export default function NewEventPage() {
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
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#14111d]">Buat Event Baru</h1>
      </div>

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-[#eae7de]" />}>
        <NewEventContent />
      </Suspense>
    </div>
  );
}
