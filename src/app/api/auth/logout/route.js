import { NextResponse } from "next/server";
import { apiError, assertSameOrigin } from "@/lib/api";
import { destroySession } from "@/lib/session";

export async function POST(request) {
  try {
    if (request) assertSameOrigin(request);
    await destroySession();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
