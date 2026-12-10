import { NextResponse } from "next/server";
import { MIME_BY_EXTENSION, readUploadedPoster } from "@/services/upload-service";

export async function GET(_request, { params }) {
  const { file } = await params;
  const bytes = await readUploadedPoster(file);
  if (!bytes) {
    return NextResponse.json({ error: "Poster tidak ditemukan." }, { status: 404 });
  }
  const ext = file.split(".").pop();
  return new NextResponse(bytes, {
    status: 200,
    headers: {
      "Content-Type": MIME_BY_EXTENSION[ext] ?? "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
