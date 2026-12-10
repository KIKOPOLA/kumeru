import { NextResponse } from "next/server";
import { apiError, assertSameOrigin } from "@/lib/api";
import { createSession } from "@/lib/session";
import { registerUser } from "@/services/user-service";
import { parseForm, registerSchema } from "@/utils/validation";

export async function POST(request) {
  try {
    assertSameOrigin(request);
    const body = await request.json().catch(() => ({}));
    const parsed = parseForm(registerSchema, {
      name: String(body.name ?? ""),
      email: String(body.email ?? ""),
      password: String(body.password ?? ""),
      confirmPassword: String(body.confirmPassword ?? body.password ?? ""),
    });
    if (parsed.errors) {
      return NextResponse.json({ error: "Validasi gagal.", fieldErrors: parsed.errors }, { status: 400 });
    }
    const user = await registerUser(parsed.data);
    await createSession(user.id);
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
