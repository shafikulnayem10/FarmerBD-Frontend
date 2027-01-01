"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Select, Textarea } from "@/components/FormFields";
import type { AdminProduct } from "@/features/admin/moderationTypes";
import { useSave } from "@/features/admin/useSave";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";

interface ModerateProductDialogProps {
  product: AdminProduct;
  onDone: () => void;
  onClose: () => void;
}

export function ModerateProductDialog({ product, onDone, onClose }: Readonly<ModerateProductDialogProps>) {
  const { t } = useLanguage();
  const { busy, error, save } = useSave();
  const [status, setStatus] = useState(product.moderationStatus === "BLOCKED" ? "VISIBLE" : "BLOCKED");
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");

  async function confirm() {
    const text = reason.trim();
    if (!text) return setReasonError(t("Write a reason.", "কারণ লিখুন।"));
    setReasonError("");
    const change = () => api.patch(`/admin/products/${product.id}/moderation`, { moderationStatus: status, reason: text });
    if (await save(change, t("Product updated", "পণ্য হালনাগাদ হয়েছে"))) {
      onDone();
      onClose();
    }
  }

  return (
    <ConfirmDialog
      open
      danger
      busy={busy}
      error={error}
      title={t(`Moderate "${product.name}"`, `"${product.name}" পর্যালোচনা`)}
      message={t("The farmer sees your reason.", "কৃষক আপনার কারণ দেখবেন।")}
      confirmLabel={t("Save", "সংরক্ষণ")}
      onConfirm={confirm}
      onCancel={onClose}
    >
      <Select
        label={t("Moderation status", "পর্যালোচনার অবস্থা")}
        value={status}
        onChange={(event) => setStatus(event.target.value)}
      >
        <option value="BLOCKED">{t("Blocked", "ব্লক করা")}</option>
        <option value="VISIBLE">{t("Visible", "দৃশ্যমান")}</option>
      </Select>
      <Textarea
        label={t("Reason (required)", "কারণ (আবশ্যক)")}
        placeholder={t("Explain the decision", "সিদ্ধান্তের কারণ লিখুন")}
        maxLength={500}
        value={reason}
        error={reasonError}
        onChange={(event) => setReason(event.target.value)}
      />
    </ConfirmDialog>
  );
}
