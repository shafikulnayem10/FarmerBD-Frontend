import type { BadgeTone } from "@/components/StatusBadge";

/** English and Bangla names of the codes the backend sends. */
export const ROLES: Record<string, { en: string; bn: string }> = {
  FARMER: { en: "FARMER", bn: "কৃষক" },
  BUYER: { en: "BUYER", bn: "ক্রেতা" },
  TRANSPORTER: { en: "TRANSPORTER", bn: "পরিবহনকারী" },
  ADMIN: { en: "ADMIN", bn: "অ্যাডমিন" },
};

export const VEHICLES: Record<string, { en: string; bn: string }> = {
  PICKUP: { en: "PICKUP", bn: "পিকআপ" },
  TRUCK: { en: "TRUCK", bn: "ট্রাক" },
  COVERED_VAN: { en: "COVERED VAN", bn: "কাভার্ড ভ্যান" },
};

export const FUELS: Record<string, { en: string; bn: string }> = {
  DIESEL: { en: "DIESEL", bn: "ডিজেল" },
};

export const TIERS = {
  FREE: { en: "FREE", bn: "ফ্রি" },
  PREMIUM: { en: "PREMIUM", bn: "প্রিমিয়াম" },
};

/** Account, verification, order, delivery and payment statuses. */
export const STATUSES: Record<string, { en: string; bn: string; tone: BadgeTone }> = {
  ACTIVE: { en: "ACTIVE", bn: "চলমান", tone: "primary" },
  SUSPENDED: { en: "SUSPENDED", bn: "স্থগিত", tone: "danger" },
  PENDING: { en: "PENDING", bn: "অপেক্ষমাণ", tone: "warning" },
  VERIFIED: { en: "VERIFIED", bn: "যাচাইকৃত", tone: "primary" },
  INACTIVE: { en: "INACTIVE", bn: "নিষ্ক্রিয়", tone: "muted" },
  REJECTED: { en: "REJECTED", bn: "প্রত্যাখ্যাত", tone: "danger" },
  PAYMENT_PENDING: { en: "PAYMENT PENDING", bn: "পেমেন্ট বাকি", tone: "warning" },
  ACCEPTED: { en: "ACCEPTED", bn: "গৃহীত", tone: "info" },
  PREPARING: { en: "PREPARING", bn: "প্রস্তুত হচ্ছে", tone: "info" },
  READY_FOR_PICKUP: { en: "READY FOR PICKUP", bn: "পিকআপের জন্য প্রস্তুত", tone: "info" },
  ASSIGNED: { en: "ASSIGNED", bn: "বরাদ্দ", tone: "info" },
  PICKED_UP: { en: "PICKED UP", bn: "পিকআপ হয়েছে", tone: "info" },
  IN_TRANSIT: { en: "IN TRANSIT", bn: "পথে আছে", tone: "info" },
  DELIVERED: { en: "DELIVERED", bn: "পৌঁছেছে", tone: "primary" },
  COMPLETED: { en: "COMPLETED", bn: "সম্পন্ন", tone: "primary" },
  CANCELLED: { en: "CANCELLED", bn: "বাতিল", tone: "danger" },
  COD: { en: "COD", bn: "COD", tone: "warning" },
  UNPAID: { en: "UNPAID", bn: "অপরিশোধিত", tone: "warning" },
  PAID: { en: "PAID", bn: "পরিশোধিত", tone: "primary" },
  FAILED: { en: "FAILED", bn: "ব্যর্থ", tone: "danger" },
  REFUND_PENDING: { en: "REFUND PENDING", bn: "রিফান্ড বাকি", tone: "warning" },
  REFUNDED: { en: "REFUNDED", bn: "রিফান্ড হয়েছে", tone: "primary" },
};
