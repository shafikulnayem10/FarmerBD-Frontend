import type { BadgeTone } from "@/components/StatusBadge";
import type { BuyerOrder, OrderStatus } from "@/features/buyer/types";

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

const REFUND_PENDING = { en: "REFUND PENDING", bn: "রিফান্ড বাকি", tone: "warning" } as const;

const PAY_NOW = { en: "PAY NOW", bn: "পে করুন", tone: "warning" } as const;

/** The badge of an order in the list. An open refund is more important than "cancelled". */
export function listBadge(order: BuyerOrder) {
  if (order.status === "PAYMENT_PENDING") return PAY_NOW;
  return order.paymentStatus === "REFUND_PENDING" ? REFUND_PENDING : ORDER_STATUS[order.status];
}

/** The second badge on the order page. null when it would repeat the order status. */
export function paymentBadge(order: BuyerOrder): { en: string; bn: string; tone: BadgeTone } | null {
  const cash = order.paymentMethod === "CASH_ON_DELIVERY";
  switch (order.paymentStatus) {
    case "PAID":
      return cash
        ? { en: "PAID · COD", bn: "পরিশোধিত · COD", tone: "primary" }
        : { en: "PAID", bn: "পরিশোধিত", tone: "primary" };
    case "REFUND_PENDING":
      return REFUND_PENDING;
    case "REFUNDED":
      return { en: "REFUNDED", bn: "রিফান্ড হয়েছে", tone: "primary" };
    case "FAILED":
      return { en: "PAYMENT FAILED", bn: "পেমেন্ট ব্যর্থ", tone: "danger" };
    default:
      return cash ? { en: "CASH ON DELIVERY", bn: "ক্যাশ অন ডেলিভারি", tone: "warning" } : null;
  }
}
