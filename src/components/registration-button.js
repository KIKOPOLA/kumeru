"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Building2, Calendar, Check, Clock, Copy, ExternalLink, Info, MapPin, X } from "lucide-react";
import { toast } from "sonner";

function parseRegistrationInfo(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    const isDemo =
      host === "example.org" ||
      host === "example.com" ||
      host === "example.net" ||
      host.endsWith(".example.org") ||
      host.endsWith(".example.com");
    return { host, isDemo, valid: true };
  } catch {
    return { host: "", isDemo: false, valid: false };
  }
}

export function RegistrationButton({
  title,
  organizer,
  location,
  dateLabel,
  timeLabel,
  priceLabel,
  registrationUrl,
  eventSlug,
  isAuthenticated,
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef(null);
  const info = parseRegistrationInfo(registrationUrl);

  function handleOpen() {
    if (!isAuthenticated) {
      toast("Masuk ke akunmu terlebih dahulu untuk mendaftar event.");
      router.push(`/login?next=${encodeURIComponent(`/events/${eventSlug}`)}`);
      return;
    }
    setOpen(true);
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  async function handleCopy(text, message) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success(message);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Gagal menyalin ke clipboard.");
    }
  }

  const summaryText = `${title}\nPenyelenggara: ${organizer}\nTanggal: ${dateLabel} (${timeLabel})\nLokasi: ${location}\nBiaya: ${priceLabel}`;

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="group inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#d94e16] px-5 text-sm font-semibold text-white hover:bg-[#bd400e]"
      >
        <span>{info.isDemo ? "Info & Simulasi Daftar" : "Daftar Event"}</span>
        <ArrowUpRight
          className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </button>

      <dialog
        ref={dialogRef}
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) setOpen(false);
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-[#cfd7e3] bg-white p-0 text-left text-[#121521] shadow-[0_24px_48px_-12px_rgba(18,21,33,0.28)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#e4e9f1] px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-[#121521]">
              {info.isDemo ? "Detail Pendaftaran Event (Demo)" : "Menuju Halaman Pendaftaran"}
            </h2>
            <p className="mt-0.5 text-xs text-[#4b5568]">
              {info.isDemo
                ? "Informasi pendaftaran untuk data demonstrasi KUMERU."
                : "Pendaftaran dikelola langsung oleh penyelenggara resmi."}
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup dialog pendaftaran"
            onClick={() => setOpen(false)}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#d5dbe5] bg-white text-[#4b5568] hover:bg-[#e4e9f1] hover:text-[#121521]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="rounded-xl border border-[#d5dbe5] bg-[#f4f6fa] p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-bold text-[#121521]">{title}</p>
              <span className="shrink-0 rounded-md bg-white px-2.5 py-0.5 text-xs font-semibold text-[#121521] border border-[#d5dbe5] tabular">
                {priceLabel}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-[#4b5568] sm:grid-cols-2">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {organizer}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {dateLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular">
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {timeLabel}
              </span>
            </div>
          </div>

          {info.isDemo ? (
            <div className="flex items-start gap-3 rounded-xl border border-[#e4c9b8] bg-[#fff7f2] p-4 text-xs leading-relaxed text-[#4b5568]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#d94e16]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#121521]">Tautan pendaftaran masih berupa data contoh</p>
                <p className="mt-1">
                  Acara ini adalah data demo KUMERU dengan URL contoh (
                  <code className="rounded bg-[#f2e4da] px-1 py-0.5 font-mono text-[11px] text-[#121521]">
                    {info.host}
                  </code>
                  ). Anda dapat menyimpan event ini ke bookmark atau memperbarui URL pendaftaran sungguhan lewat panel Admin.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#4b5568]">Tautan tujuan pendaftaran:</p>
              <div className="flex items-center gap-2 rounded-lg border border-[#d5dbe5] bg-[#f4f6fa] px-3 py-2">
                <span className="min-w-0 flex-1 truncate font-mono text-xs text-[#121521]">
                  {registrationUrl}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(registrationUrl, "Tautan pendaftaran disalin.")}
                  className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-[#b9c2d0] bg-white px-2.5 text-xs font-medium text-[#121521] hover:bg-[#e4e9f1]"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#146c43]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copied ? "Disalin" : "Salin"}
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-[#b9c2d0] bg-white px-4 text-sm font-medium text-[#121521] hover:bg-[#e4e9f1]"
            >
              Tutup
            </button>

            {info.isDemo ? (
              <button
                type="button"
                onClick={() => handleCopy(summaryText, "Ringkasan jadwal event disalin.")}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#14111d] px-4 text-sm font-semibold text-white hover:bg-[#2a243b]"
              >
                {copied ? <Check className="h-4 w-4 text-[#7ce3a1]" /> : <Copy className="h-4 w-4" />}
                {copied ? "Info Tersalin" : "Salin Info Event"}
              </button>
            ) : (
              <a
                href={registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="btn-press inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#d94e16] px-5 text-sm font-semibold text-white hover:bg-[#bd400e]"
              >
                Buka Situs Penyelenggara
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
