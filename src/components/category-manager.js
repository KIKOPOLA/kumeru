"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { createCategoryAction, deleteCategoryAction, updateCategoryAction } from "@/actions/category-actions";
import { ConfirmDialog } from "@/components/confirm-dialog";

export function CategoryManager({ categories = [] }) {
  const [createState, createFormAction, createPending] = useActionState(createCategoryAction, {
    values: { name: "" },
  });
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [deletingCat, setDeletingCat] = useState(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (createState?.success) toast.success(createState.success);
    if (createState?.error) toast.error(createState.error);
  }, [createState]);

  function startEdit(cat) {
    setEditingId(cat.id);
    setEditName(cat.name);
  }

  function saveEdit(catId) {
    startTransition(async () => {
      const res = await updateCategoryAction(catId, editName);
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success(res.success);
        setEditingId(null);
      }
    });
  }

  function confirmDelete() {
    if (!deletingCat) return;
    startTransition(async () => {
      const res = await deleteCategoryAction(deletingCat.id);
      setDeletingCat(null);
      if (res?.error) toast.error(res.error);
      else toast.success(res.success);
    });
  }

  return (
    <div className="space-y-6">
      <form
        action={createFormAction}
        className="flex flex-col gap-3 rounded-xl border border-[#d5dbe5] bg-white p-5 sm:flex-row sm:items-start"
      >
        <div className="flex-1">
          <label htmlFor="cat-name" className="sr-only">
            Nama kategori baru
          </label>
          <input
            id="cat-name"
            name="name"
            type="text"
            required
            key={createState?.success ? "reset" : "keep"}
            defaultValue={createState?.values?.name ?? ""}
            placeholder="Tambah kategori baru (mis. Kompetisi, Kesehatan)..."
            className="input-field h-10 w-full rounded-lg px-3 text-sm"
          />
          {createState?.errors?.name && (
            <p className="mt-1 text-xs text-[#c62828]">{createState.errors.name}</p>
          )}
        </div>
        <button
          type="submit"
          disabled={createPending}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#d94e16] px-4 text-sm font-semibold text-white hover:bg-[#bd400e] disabled:opacity-60"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {createPending ? "Menambah..." : "Tambah Kategori"}
        </button>
      </form>

      <div className="overflow-hidden rounded-xl border border-[#d5dbe5] bg-white">
        {categories.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#524e5e]">Belum ada kategori terdaftar.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#d5dbe5] bg-[#eef1f6] text-xs font-semibold text-[#524e5e]">
              <tr>
                <th className="px-5 py-3">Nama Kategori</th>
                <th className="px-5 py-3">Slug</th>
                <th className="px-5 py-3">Jumlah Event</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efede6]">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-[#eef1f6]">
                  <td className="px-5 py-3.5 font-medium text-[#14111d]">
                    {editingId === cat.id ? (
                      <input
                        id={`edit-cat-${cat.id}`}
                        name="editCategoryName"
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            saveEdit(cat.id);
                          } else if (e.key === "Escape") {
                            setEditingId(null);
                          }
                        }}
                        aria-label="Edit nama kategori"
                        className="input-field h-8 w-full max-w-xs rounded-md px-2.5 text-sm"
                      />
                    ) : (
                      cat.name
                    )}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#6d6978]">{cat.slug}</td>
                  <td className="px-5 py-3.5 text-sm text-[#524e5e] tabular">{cat._count.events}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      {editingId === cat.id ? (
                        <>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => saveEdit(cat.id)}
                            title="Simpan"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#14111d] text-white hover:bg-[#2a243b]"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => setEditingId(null)}
                            title="Batal"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#b9c2d0] bg-white text-[#524e5e] hover:bg-[#e4e9f1]"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startEdit(cat)}
                            title="Ubah nama kategori"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d5dbe5] bg-white text-[#14111d] hover:bg-[#e4e9f1]"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingCat(cat)}
                            title="Hapus kategori"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d5dbe5] bg-white text-[#c62828] hover:border-[#efc2c2] hover:bg-[#fff2f2]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deletingCat)}
        loading={isPending}
        title="Hapus Kategori?"
        description={
          deletingCat
            ? `Kategori "${deletingCat.name}" akan dihapus. Kategori yang masih dipakai oleh event tidak dapat dihapus.`
            : ""
        }
        confirmLabel="Hapus Kategori"
        onConfirm={confirmDelete}
        onCancel={() => setDeletingCat(null)}
      />
    </div>
  );
}
