import "server-only";
import { prisma } from "@/lib/db";
import { ServiceError, isNotFound, isUniqueViolation } from "@/utils/errors";
import { slugify } from "@/utils/validation";

export async function listCategories() {
  return prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, slug: true } });
}

export async function listCategoriesWithCounts() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, _count: { select: { events: true } } },
  });
}

// Categories that have at least one published event, for public filters.
export async function listPublicCategories() {
  return prisma.category.findMany({
    where: { events: { some: { status: "PUBLISHED" } } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true, _count: { select: { events: { where: { status: "PUBLISHED" } } } } },
  });
}

function duplicate() {
  return new ServiceError("Kategori dengan nama ini sudah ada.", { status: 409, fieldErrors: { name: "Kategori dengan nama ini sudah ada." } });
}

function toSlug(name) {
  const slug = slugify(name).slice(0, 80);
  if (!slug) throw new ServiceError("Nama kategori harus mengandung huruf atau angka.", { fieldErrors: { name: "Nama kategori harus mengandung huruf atau angka." } });
  return slug;
}

export async function createCategory({ name }) {
  try {
    return await prisma.category.create({ data: { name, slug: toSlug(name) } });
  } catch (error) {
    if (isUniqueViolation(error)) throw duplicate();
    throw error;
  }
}

export async function updateCategory(id, { name }) {
  try {
    return await prisma.category.update({ where: { id }, data: { name, slug: toSlug(name) } });
  } catch (error) {
    if (isUniqueViolation(error)) throw duplicate();
    if (isNotFound(error)) throw new ServiceError("Kategori tidak ditemukan.", { status: 404 });
    throw error;
  }
}

// Categories still used by events cannot be removed (Event.categoryId is onDelete: Restrict).
export async function deleteCategory(id) {
  const used = await prisma.event.count({ where: { categoryId: id } });
  if (used > 0) throw new ServiceError(`Kategori masih dipakai ${used} event. Pindahkan event tersebut terlebih dahulu.`, { status: 409 });
  try {
    await prisma.category.delete({ where: { id } });
  } catch (error) {
    if (isNotFound(error)) throw new ServiceError("Kategori tidak ditemukan.", { status: 404 });
    throw error;
  }
}
