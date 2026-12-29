"use client";

import type { OrderStatus } from "@/features/farmer/orderTypes";
import { useLanguage } from "@/lib/language";

export interface TimelineEvent {
  fromStatus: string | null;
  toStatus: OrderStatus | "PAYMENT_PENDING";
  reason: string | null;
  at: string;
}


const FARMER_STEPS: OrderStatus[] = ["PENDING", "ACCEPTED", "PREPARING", "READY_FOR_PICKUP"];

const STEP_NAMES: Record<OrderStatus | "PAYMENT_PENDING", { en: string; bn: string }> = {
  PAYMENT_PENDING: { en: "Waiting for payment", bn: "পেমেন্টের অপেক্ষা" },
  PENDING: { en: "Order placed", bn: "অর্ডার হয়েছে" },
  ACCEPTED: { en: "Accepted", bn: "গৃহীত" },
  PREPARING: { en: "Preparing", bn: "প্রস্তুত হচ্ছে" },
  READY_FOR_PICKUP: { en: "Ready for pickup", bn: "পিকআপের জন্য তৈরি" },
  IN_TRANSIT: { en: "In transit", bn: "পথে আছে" },
  DELIVERED: { en: "Delivered", bn: "পৌঁছেছে" },
  COMPLETED: { en: "Completed", bn: "সম্পন্ন" },
  CANCELLED: { en: "Cancelled", bn: "বাতিল" },
  REJECTED: { en: "Rejected", bn: "প্রত্যাখ্যাত" },
};

export function OrderTimeline({ status, events }: Readonly<{ status: OrderStatus; events: TimelineEvent[] }>) {
  const { lang, t } = useLanguage();

  const time = new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  });

 
  const position = FARMER_STEPS.indexOf(status);
  const upcoming = position === -1 ? [] : FARMER_STEPS.slice(position + 1);

  return (
    <ol className="flex flex-col gap-4 rounded-card border border-border bg-white p-4">
      {events.map((event) => (
        <li key={`${event.toStatus}-${event.at}`} className="flex gap-3">
          <span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-primary" aria-hidden />
          <span>
            <span className="block text-sm font-semibold">{t(STEP_NAMES[event.toStatus].en, STEP_NAMES[event.toStatus].bn)}</span>
            <span className="block text-xs text-muted">{time.format(new Date(event.at))}</span>
            {event.reason && <span className="block text-xs text-muted">{event.reason}</span>}
          </span>
        </li>
      ))}
      {upcoming.map((step, index) => (
        <li key={step} className="flex gap-3 text-muted">
          <span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-border" aria-hidden />
          <span>
            <span className="block text-sm">{t(STEP_NAMES[step].en, STEP_NAMES[step].bn)}</span>
            <span className="block text-xs">{index === 0 ? t("Your action", "আপনার কাজ") : "—"}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}