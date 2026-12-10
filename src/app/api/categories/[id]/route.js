import { NextResponse } from "next/server";
import { apiError, assertSameOrigin } from "@/lib/api";
import { assertAdmin } from "@/lib/auth";
import { deleteCategory, updateCategory } from "@/services/category-service";
import { categorySchema, parseForm } from "@/utils/validation";

export async function PUT(request, { params }) {
  try {
    assertSameOrigin(request);
    await assertAdmin();
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const parsed = parseForm(categorySchema, { name: String(body.name ?? "") });
    if (parsed.errors) {
      return NextResponse.json({ error: "Validasi gagal.", fieldErrors: parsed.errors }, { status: 400 });
    }
    const category = await updateCategory(id, parsed.data);
    return NextResponse.json({ category });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(request, { params }) {
  try {
    assertSameOrigin(request);
    await assertAdmin();
    const { id } = await params;
    await deleteCategory(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
