"use client";

import { useEffect, useRef } from "react";
import { useLanguage } from "@/lib/language";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  busy?: boolean;
  error?: string;
  children?: React.ReactNode; 
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog(props: Readonly<ConfirmDialogProps>) {
  const { open, title, message, confirmLabel, danger, busy, error, children, onConfirm, onCancel } = props;
  const { t } = useLanguage();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onCancel}
      className="m-0 mt-auto w-full max-w-full rounded-t-panel bg-white p-4 text-text backdrop:bg-black/60 md:m-auto md:max-w-sm md:rounded-panel"
    >
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-2 text-sm text-muted">{message}</p>
      {children}
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="min-h-11 flex-1 rounded-control border border-primary font-semibold text-primary disabled:opacity-60"
        >
          {t("Cancel", "বাতিল")}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className={`min-h-11 flex-1 rounded-control font-semibold text-white disabled:opacity-60 ${danger ? "bg-danger" : "bg-primary"}`}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}