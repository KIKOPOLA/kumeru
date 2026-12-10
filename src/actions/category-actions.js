"use server";

import { revalidatePath } from "next/cache";
import { actionError } from "@/lib/api";
import { assertAdmin } from "@/lib/auth";
import { createCategory, deleteCategory, updateCategory } from "@/services/category-service";
import { categorySchema, parseForm } from "@/utils/validation";

function revalidateCategories() {
  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath("/admin");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/events");
}

export async function createCategoryAction(_prevState, formData) {
  const raw = { name: String(formData.get("name") ?? "") };
  const parsed = parseForm(categorySchema, raw);
  if (parsed.errors) return { errors: parsed.errors, values: raw };

  try {
    await assertAdmin();
    await createCategory(parsed.data);
    revalidateCategories();
    return { success: "Kategori berhasil ditambahkan.", values: { name: "" } };
  } catch (error) {
    return actionError(error, raw);
  }
}

export async function updateCategoryAction(categoryId, name) {
  const raw = { name: String(name ?? "") };
  const parsed = parseForm(categorySchema, raw);
  if (parsed.errors) return { error: parsed.errors.name, errors: parsed.errors };

  try {
    await assertAdmin();
    await updateCategory(categoryId, parsed.data);
    revalidateCategories();
    return { success: "Kategori diperbarui." };
  } catch (error) {
    return actionError(error);
  }
}

export async function deleteCategoryAction(categoryId) {
  try {
    await assertAdmin();
    await deleteCategory(categoryId);
    revalidateCategories();
    return { success: "Kategori dihapus." };
  } catch (error) {
    return actionError(error);
  }
}
