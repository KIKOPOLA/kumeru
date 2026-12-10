import { unstable_rethrow } from "next/navigation";
import { NextResponse } from "next/server";
import { AuthError } from "@/lib/auth";
import { isDatabaseUnavailable } from "@/lib/db";
import { ServiceError } from "@/utils/errors";

// Protects cookie-authenticated REST Route Handlers from cross-origin / cross-subdomain CSRF.
export function assertSameOrigin(request) {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite === "cross-site") {
    throw new AuthError("Permintaan lintas situs (CSRF) ditolak.", 403);
  }
  const origin = request.headers.get("origin");
  if (!origin) return;
  let originHost;
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new AuthError("Header Origin tidak valid.", 403);
  }
  const targetHost = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  if (originHost !== targetHost) {
    throw new AuthError("Origin permintaan tidak cocok dengan host server.", 403);
  }
}

export function apiError(error) {
  unstable_rethrow(error);
  if (error instanceof AuthError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof ServiceError) {
    return NextResponse.json(
      { error: error.message, fieldErrors: error.fieldErrors ?? null },
      { status: error.status }
    );
  }
  if (isDatabaseUnavailable(error)) {
    return NextResponse.json(
      { error: "Layanan database belum terhubung. Periksa konfigurasi DATABASE_URL." },
      { status: 503 }
    );
  }
  console.error("[API Error]", error);
  return NextResponse.json({ error: "Terjadi kesalahan pada server." }, { status: 500 });
}

export function actionError(error, values = {}) {
  unstable_rethrow(error);
  if (error instanceof AuthError) {
    return { error: error.message, values };
  }
  if (error instanceof ServiceError) {
    return { error: error.message, errors: error.fieldErrors ?? {}, values };
  }
  if (isDatabaseUnavailable(error)) {
    return {
      error: "Database PostgreSQL belum terhubung. Periksa DATABASE_URL di .env.local lalu jalankan migrasi & seed.",
      values,
    };
  }
  console.error("[Action Error]", error);
  return { error: "Terjadi kesalahan pada server. Silakan coba lagi.", values };
}
