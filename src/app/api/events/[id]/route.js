import { NextResponse } from "next/server";
import { apiError, assertSameOrigin } from "@/lib/api";
import { assertAdmin, getOptionalUser } from "@/lib/auth";
import { deleteEvent, getEventById, getPublicEventBySlug, setEventStatus, updateEvent } from "@/services/event-service";
import { deletePoster, savePoster } from "@/services/upload-service";
import { eventSchema, parseForm } from "@/utils/validation";

const FIELDS = [
  "title",
  "slug",
  "shortDescription",
  "description",
  "categoryId",
  "organizer",
  "location",
  "startDate",
  "startTime",
  "endDate",
  "endTime",
  "type",
  "price",
  "registrationUrl",
  "status",
];

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const user = await getOptionalUser();
    const event =
      user?.role === "ADMIN"
        ? (await getEventById(id)) ?? (await getPublicEventBySlug(id))
        : await getPublicEventBySlug(id);
    if (!event) {
      return NextResponse.json({ error: "Event tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ event });
  } catch (error) {
    return apiError(error);
  }
}

export async function PUT(request, { params }) {
  let uploadedPoster = null;
  try {
    assertSameOrigin(request);
    await assertAdmin();
    const { id } = await params;
    const contentType = request.headers.get("content-type") ?? "";
    let raw;
    let posterFile = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      raw = Object.fromEntries(FIELDS.map((key) => [key, String(formData.get(key) ?? "")]));
      posterFile = formData.get("poster");
    } else {
      const body = await request.json().catch(() => ({}));
      raw = Object.fromEntries(FIELDS.map((key) => [key, String(body[key] ?? "")]));
    }

    const parsed = parseForm(eventSchema, raw);
    if (parsed.errors) {
      return NextResponse.json({ error: "Validasi gagal.", fieldErrors: parsed.errors }, { status: 400 });
    }

    uploadedPoster = posterFile ? await savePoster(posterFile) : null;
    const event = await updateEvent(id, parsed.data, uploadedPoster);
    return NextResponse.json({ event });
  } catch (error) {
    if (uploadedPoster) await deletePoster(uploadedPoster);
    return apiError(error);
  }
}

export async function PATCH(request, { params }) {
  try {
    assertSameOrigin(request);
    await assertAdmin();
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    if (body.status !== "DRAFT" && body.status !== "PUBLISHED") {
      return NextResponse.json({ error: "Status harus DRAFT atau PUBLISHED." }, { status: 400 });
    }
    const event = await setEventStatus(id, body.status);
    return NextResponse.json({ event });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(request, { params }) {
  try {
    assertSameOrigin(request);
    await assertAdmin();
    const { id } = await params;
    await deleteEvent(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
