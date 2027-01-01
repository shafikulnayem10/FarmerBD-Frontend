import type { BadgeTone } from "@/components/StatusBadge";
import type { OrderStatus } from "@/features/buyer/types";

export const ORDER_STATUS: Record<OrderStatus, { en: string; bn: string; tone: BadgeTone }> = {
  PAYMENT_PENDING: { en: "PAYMENT PENDING", bn: "পেমেন্ট বাকি", tone: "warning" },
  PENDING: { en: "PENDING", bn: "অপেক্ষমাণ", tone: "warning" },
  ACCEPTED: { en: "ACCEPTED", bn: "গৃহীত", tone: "info" },
  PREPARING: { en: "PREPARING", bn: "প্রস্তুত হচ্ছে", tone: "info" },
  READY_FOR_PICKUP: { en: "READY", bn: "প্রস্তুত", tone: "info" },
  IN_TRANSIT: { en: "IN TRANSIT", bn: "পথে আছে", tone: "info" },
  DELIVERED: { en: "DELIVERED", bn: "পৌঁছেছে", tone: "primary" },
  COMPLETED: { en: "COMPLETED", bn: "সম্পন্ন", tone: "primary" },
  CANCELLED: { en: "CANCELLED", bn: "বাতিল", tone: "danger" },
  REJECTED: { en: "REJECTED", bn: "প্রত্যাখ্যাত", tone: "danger" },
};
