"use client";

import { formatDateTime } from "@/features/buyer/format";
import type { OrderEvent, OrderStatus } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";

/** The normal way of an order. Cancelled and rejected orders stop earlier. */
const STEPS: OrderStatus[] = ["PENDING", "ACCEPTED", "PREPARING", "READY_FOR_PICKUP", "IN_TRANSIT", "DELIVERED"];

/** An online order starts with the payment, so its first two steps have other names. */
const ONLINE_NAMES: Partial<Record<OrderStatus, { en: string; bn: string }>> = {
  PAYMENT_PENDING: { en: "Order placed", bn: "অর্ডার দেওয়া হয়েছে" },
  PENDING: { en: "Payment received", bn: "পেমেন্ট পাওয়া গেছে" },
};

const STEP_NAMES: Record<OrderStatus, { en: string; bn: string }> = {
  PAYMENT_PENDING: { en: "Waiting for payment", bn: "পেমেন্টের অপেক্ষা" },
  PENDING: { en: "Order placed", bn: "অর্ডার দেওয়া হয়েছে" },
  ACCEPTED: { en: "Accepted", bn: "গৃহীত" },
  PREPARING: { en: "Preparing", bn: "প্রস্তুত হচ্ছে" },
  READY_FOR_PICKUP: { en: "Ready for pickup", bn: "পিকআপের জন্য প্রস্তুত" },
  IN_TRANSIT: { en: "In transit", bn: "পথে আছে" },
  DELIVERED: { en: "Delivered", bn: "পৌঁছেছে" },
  COMPLETED: { en: "Completed", bn: "সম্পন্ন" },
  CANCELLED: { en: "Cancelled", bn: "বাতিল" },
  REJECTED: { en: "Rejected", bn: "প্রত্যাখ্যাত" },
};

/** Steps that happened are green with a time. Steps that come later are grey. */
export function OrderTimeline({ status, events }: Readonly<{ status: OrderStatus; events: OrderEvent[] }>) {
  const { t, lang } = useLanguage();
  const position = STEPS.indexOf(status);
  const online = events.some((event) => event.toStatus === "PAYMENT_PENDING");
  const upcoming = position === -1 ? [] : STEPS.slice(position + 1);

  function stepName(step: OrderStatus) {
    const name = (online && ONLINE_NAMES[step]) || STEP_NAMES[step];
    return t(name.en, name.bn);
  }

  return (
    <ol className="flex flex-col gap-3 rounded-card border border-border bg-white p-3">
      {events.map((event) => (
        <li key={`${event.toStatus}-${event.at}`} className="flex gap-2.5">
          <span className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full bg-primary" aria-hidden />
          <div>
            <p className="text-sm font-semibold">{stepName(event.toStatus)}</p>
            <p className="text-xs text-muted">{formatDateTime(event.at, lang)}</p>
          </div>
        </li>
      ))}
      {status === "PAYMENT_PENDING" && (
        <li className="flex gap-2.5 text-muted">
          <span className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full bg-border" aria-hidden />
          <div>
            <p className="text-sm">{t("Payment", "পেমেন্ট")}</p>
            <p className="text-xs">{t("Waiting", "অপেক্ষায়")}</p>
          </div>
        </li>
      )}
      {upcoming.map((step, index) => (
        <li key={step} className="flex gap-2.5 text-muted">
          <span className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full bg-border" aria-hidden />
          <div>
            <p className="text-sm">
              {step === "ACCEPTED"
                ? t("Farmer accepts", "কৃষক গ্রহণ করবেন")
                : t(STEP_NAMES[step].en, STEP_NAMES[step].bn)}
            </p>
            <p className="text-xs">{index === 0 ? t("Waiting", "অপেক্ষায়") : "—"}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
