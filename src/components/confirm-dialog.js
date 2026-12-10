"use client";

import { useEffect, useRef } from "react";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Hapus",
  cancelLabel = "Batal",
  loading = false,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        if (!loading) onCancel();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current && !loading) {
          onCancel();
        }
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-[#dbd6c9] bg-white p-0 text-left text-[#14111d] shadow-[0_20px_44px_-12px_rgba(20,17,29,0.28)]"
    >
      <div className="p-6">
        <h2 className="text-base font-semibold text-[#14111d]">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#524e5e]">{description}</p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="h-9 rounded-lg border border-[#cbc6b9] bg-white px-3.5 text-sm font-medium text-[#14111d] hover:border-[#9e9788] hover:bg-[#f2f0ea] disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="h-9 rounded-lg bg-[#c62828] px-3.5 text-sm font-medium text-white hover:bg-[#a91f1f] disabled:opacity-50"
          >
            {loading ? "Memproses..." : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
