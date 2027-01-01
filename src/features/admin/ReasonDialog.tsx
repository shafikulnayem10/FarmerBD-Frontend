"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Textarea } from "@/components/FormFields";
import { useSave } from "@/features/admin/useSave";
import { useLanguage } from "@/lib/language";

interface ReasonDialogProps {
  done: string;
  change: (reason: string) => Promise<unknown>;
  onDone: () => void;
  onClose: () => void;
}

/** Asks for the reason the backend needs before a suspension, a rejection or a cancellation. */
export function ReasonDialog({ done, change, onDone, onClose }: Readonly<ReasonDialogProps>) {
  const { t } = useLanguage();
  const { busy, error, setError, save } = useSave();
  const [reason, setReason] = useState("");

  async function confirm() {
    const text = reason.trim();
    if (!text) return setError(t("Write a reason.", "কারণ লিখুন।"));
    if (await save(() => change(text), done)) {
      onDone();
      onClose();
    }
  }

  return (
    <ConfirmDialog
      open
      danger
      busy={busy}
      title={t("Are you sure?", "আপনি কি নিশ্চিত?")}
      message={t("Add a short reason before you continue.", "এগিয়ে যেতে একটি ছোট কারণ লিখুন।")}
      confirmLabel={t("Confirm", "নিশ্চিত করুন")}
      onConfirm={confirm}
      onCancel={onClose}
    >
      <Textarea
        label={t("Reason (required)", "কারণ (আবশ্যক)")}
        placeholder={t("Explain why", "কারণ লিখুন")}
        maxLength={500}
        value={reason}
        error={error}
        onChange={(event) => setReason(event.target.value)}
      />
    </ConfirmDialog>
  );
}
