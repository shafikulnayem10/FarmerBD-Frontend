"use client";

import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { useLanguage } from "@/lib/language";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  error?: string;
  children?: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  danger = false,
  busy = false,
  error,
  children,
  onConfirm,
  onCancel,
}: Readonly<ConfirmDialogProps>) {
  const { t } = useLanguage();

  return (
    <Modal open={open} title={title} busy={busy} onClose={onCancel}>
      <p className="text-sm text-muted">{message}</p>
      {children}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button variant="secondary" className="flex-1" disabled={busy} onClick={onCancel}>
          {cancelLabel ?? t("Cancel", "বাতিল")}
        </Button>
        <Button variant={danger ? "danger" : "primary"} className="flex-1" loading={busy} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
