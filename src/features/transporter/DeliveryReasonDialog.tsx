"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Textarea } from "@/components/FormFields";
import { useLanguage } from "@/lib/language";

interface DeliveryReasonDialogProps {
  kind: "decline" | "fail";
  busy: boolean;
  error: string;
  onSubmit: (reason: string) => void;
  onClose: () => void;
}

/** Asks why the driver gives the job back: before pickup (decline) or after pickup (failed). */
export function DeliveryReasonDialog({ kind, busy, error, onSubmit, onClose }: Readonly<DeliveryReasonDialogProps>) {
  const { t } = useLanguage();
  const [reason, setReason] = useState("");
  const [missing, setMissing] = useState(false);
  const decline = kind === "decline";

  function submit() {
    const text = reason.trim();
    setMissing(!text);
    if (text) onSubmit(text);
  }

  return (
    <ConfirmDialog
      open
      danger
      busy={busy}
      title={decline ? t("Decline this job?", "কাজটি ছেড়ে দেবেন?") : t("Delivery failed?", "ডেলিভারি ব্যর্থ হয়েছে?")}
      message={
        decline
          ? t("It returns to the open job list.", "এটি আবার খালি কাজের তালিকায় যাবে।")
          : t("The order goes back to Ready for pickup.", "অর্ডারটি আবার পিকআপের জন্য তৈরি অবস্থায় ফিরবে।")
      }
      confirmLabel={decline ? t("Decline", "ছেড়ে দিন") : t("Submit", "জমা দিন")}
      cancelLabel={decline ? t("Keep job", "কাজটি রাখুন") : t("Back", "ফিরে যান")}
      onConfirm={submit}
      onCancel={onClose}
    >
      <Textarea
        label={t("Reason (required)", "কারণ (আবশ্যক)")}
        placeholder={t("Vehicle breakdown", "গাড়ি নষ্ট হয়েছে")}
        maxLength={500}
        value={reason}
        error={missing ? t("Write a reason.", "কারণ লিখুন।") : error}
        onChange={(event) => {
          setReason(event.target.value);
          setMissing(false);
        }}
      />
    </ConfirmDialog>
  );
}
