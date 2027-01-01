"use client";

import { RecordRefundDialog } from "@/features/admin/OrderDialogs";
import { ReasonDialog } from "@/features/admin/ReasonDialog";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/language";

export interface PaymentDialog {
  kind: "reject" | "refund";
  id: string;
}

interface PaymentDialogsProps {
  dialog: PaymentDialog;
  onDone: () => void;
  onClose: () => void;
}

/** The questions behind "Reject hold" and "Mark refunded", for the list and the detail page. */
export function PaymentDialogs({ dialog, onDone, onClose }: Readonly<PaymentDialogsProps>) {
  const { t } = useLanguage();
  const path = `/admin/payments/${dialog.id}`;

  if (dialog.kind === "refund") {
    return <RecordRefundDialog path={`${path}/mark-refunded`} onDone={onDone} onClose={onClose} />;
  }
  return (
    <ReasonDialog
      done={t("Hold rejected", "আটকানো বাতিল হয়েছে")}
      change={(reason) => api.post(`${path}/reject-hold`, { reason })}
      onDone={onDone}
      onClose={onClose}
    />
  );
}
