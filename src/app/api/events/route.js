import { NextResponse } from "next/server";
import { apiError, assertSameOrigin } from "@/lib/api";
import { assertAdmin } from "@/lib/auth";
import { createEvent, listPublicEvents } from "@/services/event-service";
import { deletePoster, savePoster } from "@/services/upload-service";
import { eventQuerySchema, eventSchema, parseForm } from "@/utils/validation";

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

const SAFE_POSTER_PATH = /^(\/image\/event\/[a-z0-9-]+\.(jpg|png|webp)|\/media\/[a-f0-9-]{36}\.(jpg|png|webp))$/;

export async function GET(request) {
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams.entries());
    const query = eventQuerySchema.parse(params);
    const result = await listPublicEvents(query);
    return NextResponse.json(result);
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request) {
  let uploadedPoster = null;
  try {
    assertSameOrigin(request);
    await assertAdmin();
    const contentType = request.headers.get("content-type") ?? "";
    let raw;
    let posterFile = null;
    let jsonPosterPath = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      raw = Object.fromEntries(FIELDS.map((key) => [key, String(formData.get(key) ?? "")]));
      posterFile = formData.get("poster");
    } else {
      const body = await request.json().catch(() => ({}));
      raw = Object.fromEntries(FIELDS.map((key) => [key, String(body[key] ?? "")]));
      if (typeof body.poster === "string" && SAFE_POSTER_PATH.test(body.poster)) {
        jsonPosterPath = body.poster;
      }
    }

    const parsed = parseForm(eventSchema, raw);
    if (parsed.errors) {
      return NextResponse.json({ error: "Validasi gagal.", fieldErrors: parsed.errors }, { status: 400 });
    }

    uploadedPoster = posterFile ? await savePoster(posterFile) : null;
    const posterPath = uploadedPoster ?? jsonPosterPath;
    if (!posterPath) {
      return NextResponse.json(
        { error: "Validasi gagal.", fieldErrors: { poster: "Poster event wajib diunggah." } },
        { status: 400 }
      );
    }

    const event = await createEvent(parsed.data, posterPath);
    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    if (uploadedPoster) await deletePoster(uploadedPoster);
    return apiError(error);
  }
}
