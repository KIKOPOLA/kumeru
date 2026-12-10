import { NextResponse } from "next/server";
import { apiError, assertSameOrigin } from "@/lib/api";
import { createSession } from "@/lib/session";
import { verifyCredentials } from "@/services/user-service";
import { loginSchema, parseForm } from "@/utils/validation";

export async function POST(request) {
  try {
    assertSameOrigin(request);
    const body = await request.json().catch(() => ({}));
    const parsed = parseForm(loginSchema, {
      email: String(body.email ?? ""),
      password: String(body.password ?? ""),
    });
    if (parsed.errors) {
      return NextResponse.json({ error: "Validasi gagal.", fieldErrors: parsed.errors }, { status: 400 });
    }
    const user = await verifyCredentials(parsed.data);
    if (!user) {
      return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
    }
    await createSession(user.id);
    return NextResponse.json({ user });
  } catch (error) {
    return apiError(error);
  }
}
