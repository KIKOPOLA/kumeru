import { NextResponse } from "next/server";
import { apiError, assertSameOrigin } from "@/lib/api";
import { assertAdmin } from "@/lib/auth";
import { createCategory, listCategoriesWithCounts } from "@/services/category-service";
import { categorySchema, parseForm } from "@/utils/validation";

export async function GET() {
  try {
    const categories = await listCategoriesWithCounts();
    return NextResponse.json({ categories });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request) {
  try {
    assertSameOrigin(request);
    await assertAdmin();
    const body = await request.json().catch(() => ({}));
    const parsed = parseForm(categorySchema, { name: String(body.name ?? "") });
    if (parsed.errors) {
      return NextResponse.json({ error: "Validasi gagal.", fieldErrors: parsed.errors }, { status: 400 });
    }
    const category = await createCategory(parsed.data);
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
