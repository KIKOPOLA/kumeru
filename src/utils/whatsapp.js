const DEFAULT_ADMIN_WHATSAPP = "6281234567890";
const DEFAULT_MESSAGE =
  "Halo Admin KUMERU, saya penyelenggara event ingin mengajukan atau berkonsultasi mengenai publikasi event di KUMERU.";

export function buildWhatsAppUrl(rawPhone = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP) {
  const digits = String(rawPhone || "").replace(/\D/g, "");
  const normalized = digits
    ? digits.startsWith("0")
      ? `62${digits.slice(1)}`
      : digits
    : DEFAULT_ADMIN_WHATSAPP;

  return `https://wa.me/${normalized}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;
}
