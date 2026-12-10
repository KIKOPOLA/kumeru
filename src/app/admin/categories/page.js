import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { isDatabaseUnavailable } from "@/lib/db";
import { listCategoriesWithCounts } from "@/services/category-service";
import { CategoryManager } from "@/components/category-manager";
import { DbUnavailableNotice } from "@/components/db-notice";

export const metadata = {
  title: "Kelola Kategori — Admin",
};

async function CategoriesContent() {
  let categories = [];
  try {
    await requireAdmin();
    categories = await listCategoriesWithCounts();
  } catch (error) {
    if (isDatabaseUnavailable(error)) return <DbUnavailableNotice />;
    throw error;
  }

  return <CategoryManager categories={categories} />;
}

export default function AdminCategoriesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#14111d]">Kelola Kategori</h1>
        <p className="mt-1 text-sm text-[#524e5e]">
          Tambah, ubah nama, atau hapus kategori event yang belum digunakan.
        </p>
      </div>

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-[#eae7de]" />}>
        <CategoriesContent />
      </Suspense>
    </div>
  );
}
