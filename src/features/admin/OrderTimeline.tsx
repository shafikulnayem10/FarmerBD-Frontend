"use client";

import { useFormat } from "@/features/admin/format";
import type { OrderEvent } from "@/features/admin/orderTypes";
import { useLanguage } from "@/lib/language";

const NAMES: Record<string, { en: string; bn: string }> = {
  PAYMENT_PENDING: { en: "Waiting for payment", bn: "পেমেন্ট বাকি" },
  PENDING: { en: "Order placed", bn: "অর্ডার দেওয়া হয়েছে" },
  ACCEPTED: { en: "Accepted", bn: "গৃহীত" },
  PREPARING: { en: "Preparing", bn: "প্রস্তুত হচ্ছে" },
  READY_FOR_PICKUP: { en: "Ready for pickup", bn: "পিকআপের জন্য প্রস্তুত" },
  IN_TRANSIT: { en: "In transit", bn: "পথে আছে" },
  DELIVERED: { en: "Delivered", bn: "পৌঁছে গেছে" },
  COMPLETED: { en: "Completed", bn: "সম্পন্ন" },
  CANCELLED: { en: "Cancelled", bn: "বাতিল" },
  REJECTED: { en: "Rejected", bn: "প্রত্যাখ্যাত" },
};

const STEPS = ["PAYMENT_PENDING", "PENDING", "ACCEPTED", "PREPARING", "READY_FOR_PICKUP", "IN_TRANSIT", "DELIVERED"];

/** What happened to the order, then the steps that are still to come. */
export function OrderTimeline({ status, events }: Readonly<{ status: string; events: OrderEvent[] }>) {
  const { t } = useLanguage();
  const { dateTime } = useFormat();
  const name = (code: string) => (NAMES[code] ? t(NAMES[code].en, NAMES[code].bn) : code);

  // A finished or cancelled order is not in STEPS, so nothing is left. The design has no "In transit" step to come.
  const position = STEPS.indexOf(status);
  const upcoming = position === -1 ? [] : STEPS.slice(position + 1).filter((step) => step !== "IN_TRANSIT");

  return (
    <ol className="flex flex-col gap-3 rounded-card border border-border bg-white p-3">
      {events.map((event) => (
        <li key={`${event.toStatus}-${event.at}`} className="flex gap-2.5">
          <span className="h-3.5 w-3.5 shrink-0 rounded-full bg-primary" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{name(event.toStatus)}</p>
            <p className="text-xs text-muted">{dateTime(event.at)}</p>
            {event.reason && <p className="text-xs text-muted [overflow-wrap:anywhere]">{event.reason}</p>}
          </div>
        </li>
      ))}
      {upcoming.map((step) => (
        <li key={step} className="flex gap-2.5 text-muted">
          <span className="h-3.5 w-3.5 shrink-0 rounded-full bg-border" aria-hidden />
          <div>
            <p className="text-sm">{name(step)}</p>
            <p className="text-xs">—</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
