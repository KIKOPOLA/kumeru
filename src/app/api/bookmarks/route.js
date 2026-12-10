import { NextResponse } from "next/server";
import { apiError, assertSameOrigin } from "@/lib/api";
import { assertUser } from "@/lib/auth";
import { addBookmark, listBookmarks, removeBookmark } from "@/services/bookmark-service";

export async function GET() {
  try {
    const user = await assertUser();
    const bookmarks = await listBookmarks(user.id);
    return NextResponse.json({ bookmarks });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request) {
  try {
    assertSameOrigin(request);
    const user = await assertUser();
    const body = await request.json().catch(() => ({}));
    const eventId = String(body.eventId ?? "").trim();
    if (!eventId) {
      return NextResponse.json({ error: "eventId wajib diisi." }, { status: 400 });
    }
    await addBookmark(user.id, eventId);
    return NextResponse.json({ bookmarked: true }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(request) {
  try {
    assertSameOrigin(request);
    const user = await assertUser();
    const urlEventId = new URL(request.url).searchParams.get("eventId");
    const body = urlEventId ? {} : await request.json().catch(() => ({}));
    const eventId = String(urlEventId ?? body.eventId ?? "").trim();
    if (!eventId) {
      return NextResponse.json({ error: "eventId wajib diisi." }, { status: 400 });
    }
    await removeBookmark(user.id, eventId);
    return NextResponse.json({ bookmarked: false });
  } catch (error) {
    return apiError(error);
  }
}
