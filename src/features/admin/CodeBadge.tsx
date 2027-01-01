"use client";

import { StatusBadge } from "@/components/StatusBadge";
import { STATUSES } from "@/features/admin/labels";
import { useLanguage } from "@/lib/language";

/** The badge for a status code, for example PENDING. */
export function CodeBadge({ status }: Readonly<{ status: string }>) {
  const { t } = useLanguage();
  const label = STATUSES[status];
  return (
    <span className="whitespace-nowrap">
      <StatusBadge tone={label?.tone ?? "muted"}>{label ? t(label.en, label.bn) : status}</StatusBadge>
    </span>
  );
}

/** The payment badge of an order. Cash that is still to be collected shows as COD. */
export function PaymentBadge({ order }: Readonly<{ order: { paymentMethod: string; paymentStatus: string } }>) {
  const cashToCollect = order.paymentMethod === "CASH_ON_DELIVERY" && order.paymentStatus === "UNPAID";
  return <CodeBadge status={cashToCollect ? "COD" : order.paymentStatus} />;
}
