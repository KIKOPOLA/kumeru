import { buildWhatsAppUrl } from "@/utils/whatsapp";

export function WhatsAppAdminButton() {
  const href = buildWhatsAppUrl();

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hubungi Admin KUMERU via WhatsApp untuk pengajuan event"
      title="Hubungi Admin KUMERU via WhatsApp"
      className="btn-press fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#15803d] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(18,21,33,0.16)] hover:bg-[#166534]"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.76 14.07c-.24.68-1.4 1.3-1.94 1.38-.49.07-1.12.1-1.8-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.14-.2-1.18-1.57-1.18-3 0-1.43.75-2.13 1.02-2.42.27-.29.59-.36.79-.36.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.82 2.02.89 2.17.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.03 1.12 1 2.07 1.31 2.37 1.46.3.15.47.12.65-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.49.22.56.35.07.12.07.72-.17 1.4Z" />
      </svg>
      <span className="sm:hidden">WA Admin</span>
      <span className="hidden sm:inline">WA Admin · Ajukan Event</span>
    </a>
  );
}
