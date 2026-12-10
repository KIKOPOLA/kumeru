import { z } from "zod";

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
export const MAX_PRICE = 100_000_000;

export function slugify(value) {
  return String(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 170);
}

// Event times are entered and shown in WIB (UTC+7), independent of the server time zone.
export function toWibDate(date, time) {
  return new Date(`${date}T${time}:00+07:00`);
}

const email = z.string().trim().toLowerCase().pipe(z.email("Format email tidak valid.").max(255));
const password = z
  .string()
  .min(8, "Password minimal 8 karakter.")
  .max(72, "Password maksimal 72 karakter.")
  .regex(/[A-Za-z]/, "Password harus mengandung huruf.")
  .regex(/\d/, "Password harus mengandung angka.");
const name = z.string().trim().min(2, "Nama minimal 2 karakter.").max(100, "Nama maksimal 100 karakter.");

export const registerSchema = z
  .object({ name, email, password, confirmPassword: z.string() })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi password tidak sama.",
  });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password wajib diisi.").max(72),
});

export const profileSchema = z.object({ name });

export const passwordChangeSchema = z
  .object({ currentPassword: z.string().min(1, "Password lama wajib diisi."), newPassword: password, confirmPassword: z.string() })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi password tidak sama.",
  });

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter.").max(60, "Nama kategori maksimal 60 karakter."),
});

export const eventSchema = z
  .object({
    title: z.string().trim().min(5, "Judul minimal 5 karakter.").max(150, "Judul maksimal 150 karakter."),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .max(170, "Slug maksimal 170 karakter.")
      .refine((value) => value === "" || SLUG_PATTERN.test(value), "Slug hanya boleh huruf kecil, angka, dan tanda hubung."),
    shortDescription: z.string().trim().min(10, "Deskripsi singkat minimal 10 karakter.").max(300, "Deskripsi singkat maksimal 300 karakter."),
    description: z.string().trim().min(30, "Deskripsi lengkap minimal 30 karakter.").max(10_000, "Deskripsi lengkap terlalu panjang."),
    categoryId: z.string().trim().min(1, "Kategori wajib dipilih."),
    organizer: z.string().trim().min(2, "Penyelenggara wajib diisi.").max(120),
    location: z.string().trim().min(2, "Lokasi wajib diisi.").max(160),
    startDate: z.string().regex(DATE_PATTERN, "Tanggal mulai tidak valid."),
    startTime: z.string().regex(TIME_PATTERN, "Jam mulai tidak valid."),
    endDate: z.string().regex(DATE_PATTERN, "Tanggal selesai tidak valid."),
    endTime: z.string().regex(TIME_PATTERN, "Jam selesai tidak valid."),
    type: z.enum(["FREE", "PAID"], { error: "Tipe event tidak valid." }),
    price: z.string().trim().optional().default(""),
    registrationUrl: z
      .string()
      .trim()
      .pipe(z.url({ protocol: /^https?$/, error: "URL pendaftaran harus diawali http:// atau https://." }).max(2048)),
    status: z.enum(["DRAFT", "PUBLISHED"], { error: "Status tidak valid." }),
  })
  .transform((data, ctx) => {
    const startAt = toWibDate(data.startDate, data.startTime);
    const endAt = toWibDate(data.endDate, data.endTime);
    if (Number.isNaN(startAt.getTime())) {
      ctx.addIssue({ code: "custom", path: ["startDate"], message: "Tanggal mulai tidak valid." });
    }
    if (Number.isNaN(endAt.getTime())) {
      ctx.addIssue({ code: "custom", path: ["endDate"], message: "Tanggal selesai tidak valid." });
    } else if (endAt <= startAt) {
      ctx.addIssue({ code: "custom", path: ["endTime"], message: "Waktu selesai harus setelah waktu mulai." });
    }

    let price = 0;
    if (data.type === "PAID") {
      const digits = data.price.replace(/[.\s]/g, "");
      price = /^\d+$/.test(digits) ? Number(digits) : NaN;
      if (!Number.isSafeInteger(price) || price <= 0) {
        ctx.addIssue({ code: "custom", path: ["price"], message: "Event berbayar wajib memiliki harga lebih dari Rp0." });
      } else if (price > MAX_PRICE) {
        ctx.addIssue({ code: "custom", path: ["price"], message: "Harga terlalu besar." });
      }
    }

    return {
      title: data.title,
      slug: data.slug || slugify(data.title),
      shortDescription: data.shortDescription,
      description: data.description,
      categoryId: data.categoryId,
      organizer: data.organizer,
      location: data.location,
      startAt,
      endAt,
      type: data.type,
      price,
      registrationUrl: data.registrationUrl,
      status: data.status,
    };
  });

export const eventQuerySchema = z.object({
  q: z.string().trim().max(100).catch("").default(""),
  category: z.string().trim().max(80).catch("").default(""),
  type: z.enum(["FREE", "PAID"]).optional().catch(undefined),
  date: z.enum(["upcoming", "today", "week", "month", "past"]).optional().catch(undefined),
  sort: z.enum(["newest", "soonest"]).catch("newest").default("newest"),
  page: z.coerce.number().int().min(1).max(10_000).catch(1).default(1),
});

export function safeRedirect(nextPath, fallback = "/dashboard") {
  if (
    typeof nextPath === "string" &&
    nextPath.startsWith("/") &&
    !nextPath.startsWith("//") &&
    !nextPath.startsWith("/\\")
  ) {
    return nextPath;
  }
  return fallback;
}

// Returns { data } or { errors } where errors maps field names to the first message.
export function parseForm(schema, values) {
  const result = schema.safeParse(values);
  if (result.success) return { data: result.data };
  const errors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] ?? "form";
    errors[key] ??= issue.message;
  }
  return { errors };
}
