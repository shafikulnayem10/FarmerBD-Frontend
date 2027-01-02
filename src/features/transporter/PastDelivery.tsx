"use client";

import { CodeBadge } from "@/features/admin/CodeBadge";
import { formatDate } from "@/features/buyer/format";
import { useBackLink } from "@/features/transporter/backLink";
import type { Delivery } from "@/features/transporter/deliveries";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/money";
import { placeBn } from "@/lib/locations";

/** A delivery that is over: delivered or failed. It has no phone numbers. */
export function PastDelivery({ delivery }: Readonly<{ delivery: Delivery }>) {
  const { t, lang } = useLanguage();
  useBackLink("/transporter/earnings");

  const rows = [
    { label: t("Pickup", "পিকআপ"), value: t(delivery.pickup.address, placeBn(delivery.pickup.address)) },
    { label: t("Drop", "পৌঁছানো"), value: t(delivery.drop.address, placeBn(delivery.drop.address)) },
  ];
  const steps = [
    { label: t("Assigned", "দায়িত্ব পেয়েছেন"), at: delivery.assignedAt },
    { label: t("Picked up", "পণ্য তুলেছেন"), at: delivery.pickedUpAt },
    { label: t("Delivered", "পৌঁছে দিয়েছেন"), at: delivery.deliveredAt },
  ].filter((step) => step.at);

  return (
    <div className="flex max-w-[720px] flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
        <CodeBadge status={delivery.status} />
        {delivery.status === "DELIVERED" && delivery.fare !== null && formatMoney(delivery.fare)}
      </div>
      {(delivery.declined || delivery.reason) && (
        <p className="break-words rounded-control bg-warning-soft px-3 py-3 text-sm text-warning">
          {[delivery.declined ? t("You declined this job", "আপনি কাজটি ছেড়ে দিয়েছেন") : t("Reason", "কারণ"), delivery.reason].filter(Boolean).join(": ")}
        </p>
      )}
      <dl className="flex flex-col gap-2 rounded-card border border-border bg-white p-3 text-sm">
        {rows.map((row, index) => (
          <div key={index} className="flex justify-between gap-4">
            <dt className="shrink-0 text-muted">{row.label}</dt>
            <dd className="min-w-0 break-words text-right font-medium">{row.value || "—"}</dd>
          </div>
        ))}
      </dl>
      {steps.length > 0 && (
        <ol className="flex flex-col gap-3 rounded-card border border-border bg-white p-3">
          {steps.map((step) => (
            <li key={step.label} className="flex gap-3">
              <span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-primary" aria-hidden />
              <span>
                <span className="block text-sm font-semibold">{step.label}</span>
                <span className="block text-xs text-muted">{formatDate(step.at, lang)}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
