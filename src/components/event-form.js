"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Loader2, Upload } from "lucide-react";
import { createEventAction, updateEventAction } from "@/actions/event-actions";
import { SelectMenu } from "@/components/ui/select-menu";

function clientSlugify(value) {
  return String(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 170);
}

const EVENT_TYPE_OPTIONS = [
  { value: "FREE", label: "FREE (Gratis — Rp0)" },
  { value: "PAID", label: "PAID (Berbayar > Rp0)" },
];

const EVENT_STATUS_OPTIONS = [
  { value: "DRAFT", label: "DRAFT (Sembunyikan dari publik)" },
  { value: "PUBLISHED", label: "PUBLISHED (Tampilkan ke publik)" },
];

export function EventForm({ mode = "create", categories = [], initialValues = {}, eventId, existingPoster }) {
  const boundAction = mode === "edit" ? updateEventAction.bind(null, eventId) : createEventAction;
  const [state, formAction, isPending] = useActionState(boundAction, {
    values: initialValues,
    errors: {},
  });

  const v = state?.values ?? initialValues;
  const err = state?.errors ?? {};

  const [title, setTitle] = useState(v.title ?? "");
  const [slug, setSlug] = useState(v.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(v.slug));
  const [categoryId, setCategoryId] = useState(v.categoryId ?? "");
  const [eventType, setEventType] = useState(v.type ?? "FREE");
  const [status, setStatus] = useState(v.status ?? "DRAFT");
  const [previewUrl, setPreviewUrl] = useState(existingPoster ?? null);
  const [fileError, setFileError] = useState(null);

  const categoryOptions = categories.map((cat) => ({ value: cat.id, label: cat.name }));

  function handleTitleChange(e) {
    const nextTitle = e.target.value;
    setTitle(nextTitle);
    if (!slugTouched) {
      setSlug(clientSlugify(nextTitle));
    }
  }

  function handlePosterChange(e) {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setFileError("Ukuran file melebihi 2 MB. Pilih gambar yang lebih kecil.");
      e.target.value = "";
      return;
    }
    setPreviewUrl(URL.createObjectURL(file));
  }

  return (
    <form action={formAction} className="space-y-6">
      {state?.error && (
        <div role="alert" className="rounded-xl border border-[#efc2c2] bg-[#fff2f2] px-4 py-3 text-sm text-[#a91f1f]">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-xl border border-[#d5dbe5] bg-white p-6 lg:col-span-8">
          <div>
            <label htmlFor="ev-title" className="block text-sm font-medium text-[#14111d]">
              Judul Event <span className="text-[#c62828]">*</span>
            </label>
            <input
              id="ev-title"
              name="title"
              type="text"
              required
              value={title}
              onChange={handleTitleChange}
              placeholder="Contoh: Indonesia Tech Connect 2026"
              className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm"
            />
            {err.title && <p className="mt-1 text-xs text-[#c62828]">{err.title}</p>}
          </div>

          <div>
            <label htmlFor="ev-slug" className="block text-sm font-medium text-[#14111d]">
              Slug URL <span className="text-xs font-normal text-[#524e5e]">(unik, huruf kecil & tanda hubung)</span>
            </label>
            <input
              id="ev-slug"
              name="slug"
              type="text"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              placeholder="indonesia-tech-connect-2026"
              className="input-field mt-1.5 h-10 w-full rounded-lg px-3 font-mono text-sm"
            />
            {err.slug && <p className="mt-1 text-xs text-[#c62828]">{err.slug}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span id="ev-category-label" className="block text-sm font-medium text-[#14111d]">
                Kategori <span className="text-[#c62828]">*</span>
              </span>
              <div className="mt-1.5">
                <SelectMenu
                  id="ev-category"
                  labelId="ev-category-label"
                  name="categoryId"
                  placeholder={categories.length === 0 ? "Belum ada kategori" : "Pilih kategori..."}
                  value={categoryId}
                  options={categoryOptions}
                  onChange={setCategoryId}
                />
              </div>
              {categories.length === 0 && (
                <p className="mt-1 text-xs text-[#d94e16]">
                  Buat kategori dulu di{" "}
                  <Link href="/admin/categories" className="font-semibold underline">
                    Kelola Kategori
                  </Link>
                  .
                </p>
              )}
              {err.categoryId && <p className="mt-1 text-xs text-[#c62828]">{err.categoryId}</p>}
            </div>

            <div>
              <label htmlFor="ev-organizer" className="block text-sm font-medium text-[#14111d]">
                Penyelenggara <span className="text-[#c62828]">*</span>
              </label>
              <input
                id="ev-organizer"
                name="organizer"
                type="text"
                required
                defaultValue={v.organizer ?? ""}
                placeholder="Tech Community Indonesia"
                className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm"
              />
              {err.organizer && <p className="mt-1 text-xs text-[#c62828]">{err.organizer}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="ev-location" className="block text-sm font-medium text-[#14111d]">
              Lokasi / Venue <span className="text-[#c62828]">*</span>
            </label>
            <input
              id="ev-location"
              name="location"
              type="text"
              required
              defaultValue={v.location ?? ""}
              placeholder="Surabaya atau Online"
              className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm"
            />
            {err.location && <p className="mt-1 text-xs text-[#c62828]">{err.location}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ev-start-date" className="block text-sm font-medium text-[#14111d]">
                Tanggal Mulai (WIB) <span className="text-[#c62828]">*</span>
              </label>
              <input
                id="ev-start-date"
                name="startDate"
                type="date"
                required
                defaultValue={v.startDate ?? ""}
                className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm"
              />
              {err.startDate && <p className="mt-1 text-xs text-[#c62828]">{err.startDate}</p>}
            </div>

            <div>
              <label htmlFor="ev-start-time" className="block text-sm font-medium text-[#14111d]">
                Jam Mulai (WIB) <span className="text-[#c62828]">*</span>
              </label>
              <input
                id="ev-start-time"
                name="startTime"
                type="time"
                required
                defaultValue={v.startTime ?? "09:00"}
                className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm"
              />
              {err.startTime && <p className="mt-1 text-xs text-[#c62828]">{err.startTime}</p>}
            </div>

            <div>
              <label htmlFor="ev-end-date" className="block text-sm font-medium text-[#14111d]">
                Tanggal Selesai (WIB) <span className="text-[#c62828]">*</span>
              </label>
              <input
                id="ev-end-date"
                name="endDate"
                type="date"
                required
                defaultValue={v.endDate ?? ""}
                className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm"
              />
              {err.endDate && <p className="mt-1 text-xs text-[#c62828]">{err.endDate}</p>}
            </div>

            <div>
              <label htmlFor="ev-end-time" className="block text-sm font-medium text-[#14111d]">
                Jam Selesai (WIB) <span className="text-[#c62828]">*</span>
              </label>
              <input
                id="ev-end-time"
                name="endTime"
                type="time"
                required
                defaultValue={v.endTime ?? "15:00"}
                className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm"
              />
              {err.endTime && <p className="mt-1 text-xs text-[#c62828]">{err.endTime}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="ev-short" className="block text-sm font-medium text-[#14111d]">
              Deskripsi Singkat <span className="text-xs font-normal text-[#524e5e]">(10–300 karakter)</span>
            </label>
            <textarea
              id="ev-short"
              name="shortDescription"
              rows={2}
              required
              defaultValue={v.shortDescription ?? ""}
              placeholder="Ringkasan satu-dua kalimat untuk kartu event..."
              className="input-field mt-1.5 w-full rounded-lg p-3 text-sm"
            />
            {err.shortDescription && <p className="mt-1 text-xs text-[#c62828]">{err.shortDescription}</p>}
          </div>

          <div>
            <label htmlFor="ev-desc" className="block text-sm font-medium text-[#14111d]">
              Deskripsi Lengkap <span className="text-xs font-normal text-[#524e5e]">(min. 30 karakter)</span>
            </label>
            <textarea
              id="ev-desc"
              name="description"
              rows={6}
              required
              defaultValue={v.description ?? ""}
              placeholder="Jelaskan detail acara, materi pembahasan, siapa yang cocok hadir, dan informasi penting lainnya..."
              className="input-field mt-1.5 w-full rounded-lg p-3 text-sm"
            />
            {err.description && <p className="mt-1 text-xs text-[#c62828]">{err.description}</p>}
          </div>

          <div>
            <label htmlFor="ev-url" className="block text-sm font-medium text-[#14111d]">
              URL Pendaftaran Eksternal <span className="text-[#c62828]">*</span>
            </label>
            <input
              id="ev-url"
              name="registrationUrl"
              type="url"
              required
              defaultValue={v.registrationUrl ?? ""}
              placeholder="https://contoh-penyelenggara.id/daftar"
              className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm"
            />
            {err.registrationUrl && <p className="mt-1 text-xs text-[#c62828]">{err.registrationUrl}</p>}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-[#d5dbe5] bg-white p-6 space-y-4">
            <h2 className="text-base font-bold text-[#14111d]">Biaya & Status</h2>

            <div>
              <span id="ev-type-label" className="block text-sm font-medium text-[#14111d]">
                Tipe Event
              </span>
              <div className="mt-1.5">
                <SelectMenu
                  id="ev-type"
                  labelId="ev-type-label"
                  name="type"
                  value={eventType}
                  options={EVENT_TYPE_OPTIONS}
                  onChange={setEventType}
                />
              </div>
              {err.type && <p className="mt-1 text-xs text-[#c62828]">{err.type}</p>}
            </div>

            {eventType === "PAID" ? (
              <div>
                <label htmlFor="ev-price" className="block text-sm font-medium text-[#14111d]">
                  Harga Tiket (Rp) <span className="text-[#c62828]">*</span>
                </label>
                <input
                  id="ev-price"
                  name="price"
                  type="number"
                  min={1}
                  required
                  defaultValue={v.price ?? ""}
                  placeholder="75000"
                  className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm tabular"
                />
                {err.price && <p className="mt-1 text-xs text-[#c62828]">{err.price}</p>}
              </div>
            ) : (
              <input type="hidden" name="price" value="0" />
            )}

            <div>
              <span id="ev-status-label" className="block text-sm font-medium text-[#14111d]">
                Status Publikasi
              </span>
              <div className="mt-1.5">
                <SelectMenu
                  id="ev-status"
                  labelId="ev-status-label"
                  name="status"
                  value={status}
                  options={EVENT_STATUS_OPTIONS}
                  onChange={setStatus}
                />
              </div>
              {err.status && <p className="mt-1 text-xs text-[#c62828]">{err.status}</p>}
            </div>
          </div>

          <div className="rounded-xl border border-[#d5dbe5] bg-white p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#14111d]">Poster Event (4:5)</h2>
              <p className="mt-0.5 text-xs text-[#524e5e]">
                Format JPG, PNG, atau WebP (maks. 2 MB).
              </p>
            </div>

            {previewUrl && (
              <div className="overflow-hidden rounded-lg border border-[#d5dbe5] bg-[#120b20]">
                <Image
                  src={previewUrl}
                  alt="Pratinjau poster"
                  width={400}
                  height={500}
                  unoptimized
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
            )}

            <label
              htmlFor="ev-poster"
              className="btn-press flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#b9c2d0] bg-[#eef1f6] px-4 py-3 text-sm font-medium text-[#14111d] transition-colors hover:border-[#9e9788] hover:bg-[#e4e9f1]"
            >
              <Upload className="h-4 w-4 text-[#524e5e]" aria-hidden="true" />
              <span>{mode === "edit" ? "Ganti Poster (Opsional)" : "Pilih File Poster"}</span>
              <input
                id="ev-poster"
                name="poster"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePosterChange}
                className="sr-only"
              />
            </label>
            {(fileError || err.poster) && (
              <p className="text-xs text-[#c62828]">{fileError ?? err.poster}</p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#d94e16] px-5 text-sm font-semibold text-white hover:bg-[#bd400e] disabled:opacity-60"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {isPending ? "Menyimpan..." : mode === "edit" ? "Simpan Perubahan" : "Simpan Event"}
            </button>
            <Link
              href="/admin/events"
              className="btn-press inline-flex h-11 items-center rounded-lg border border-[#b9c2d0] bg-white px-4 text-sm font-medium text-[#14111d] transition-colors hover:border-[#9e9788] hover:bg-[#e4e9f1]"
            >
              Batal
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
}
