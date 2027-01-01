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

export const REPORT_REASONS: Record<string, { en: string; bn: string }> = {
  INCORRECT_INFO: { en: "Incorrect information", bn: "ভুল তথ্য" },
  MISLEADING_PRICE: { en: "Misleading price", bn: "বিভ্রান্তিকর দাম" },
  FAKE_OR_DUPLICATE: { en: "Fake or duplicate", bn: "ভুয়া বা ডুপ্লিকেট" },
  SUSPICIOUS_SELLER: { en: "Suspicious seller", bn: "সন্দেহজনক বিক্রেতা" },
  INAPPROPRIATE_CONTENT: { en: "Inappropriate content", bn: "অনুপযুক্ত বিষয়বস্তু" },
  QUALITY_CONCERN: { en: "Quality concern", bn: "মান নিয়ে অভিযোগ" },
  OTHER: { en: "Other", bn: "অন্যান্য" },
};

export const PAYMENT_PURPOSES: Record<string, { en: string; bn: string }> = {
  ORDER_CHECKOUT: { en: "Order checkout", bn: "অর্ডার চেকআউট" },
  SUBSCRIPTION: { en: "Subscription", bn: "সাবস্ক্রিপশন" },
};

export const SUBSCRIPTION_SOURCES: Record<string, { en: string; bn: string }> = {
  PAYMENT: { en: "Payment", bn: "পেমেন্ট" },
  ADMIN_GRANT: { en: "Admin grant", bn: "অ্যাডমিন অনুদান" },
};

export const STOCK_REASONS: Record<string, { en: string; bn: string }> = {
  ORDER_RESERVED: { en: "Order", bn: "অর্ডার" },
  ORDER_RESTORED: { en: "Order cancelled", bn: "অর্ডার বাতিল" },
  MANUAL_UPDATE: { en: "Farmer update", bn: "কৃষকের হালনাগাদ" },
};

/** Every status the admin pages show. */
export const STATUSES: Record<string, { en: string; bn: string; tone: BadgeTone }> = {
  ACTIVE: { en: "ACTIVE", bn: "চলমান", tone: "primary" },
  SUSPENDED: { en: "SUSPENDED", bn: "স্থগিত", tone: "danger" },
  PENDING: { en: "PENDING", bn: "অপেক্ষমাণ", tone: "warning" },
  VERIFIED: { en: "VERIFIED", bn: "যাচাইকৃত", tone: "primary" },
  INACTIVE: { en: "INACTIVE", bn: "নিষ্ক্রিয়", tone: "muted" },
  REJECTED: { en: "REJECTED", bn: "প্রত্যাখ্যাত", tone: "danger" },
  OUT_OF_STOCK: { en: "OUT OF STOCK", bn: "স্টক নেই", tone: "warning" },
  DRAFT: { en: "DRAFT", bn: "খসড়া", tone: "muted" },
  ARCHIVED: { en: "ARCHIVED", bn: "আর্কাইভ", tone: "muted" },
  BLOCKED: { en: "BLOCKED", bn: "ব্লক করা", tone: "danger" },
  UNDER_REVIEW: { en: "UNDER REVIEW", bn: "পর্যালোচনাধীন", tone: "info" },
  RESOLVED: { en: "RESOLVED", bn: "নিষ্পন্ন", tone: "primary" },
  VISIBLE: { en: "VISIBLE", bn: "দৃশ্যমান", tone: "primary" },
  HIDDEN: { en: "HIDDEN", bn: "লুকানো", tone: "danger" },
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
  ON_HOLD: { en: "ON HOLD", bn: "আটকে আছে", tone: "warning" },
  REFUND: { en: "REFUND", bn: "রিফান্ড", tone: "warning" },
  INITIATED: { en: "INITIATED", bn: "শুরু হয়েছে", tone: "info" },
  SUCCESS: { en: "SUCCESS", bn: "সফল", tone: "primary" },
  EXPIRED: { en: "EXPIRED", bn: "মেয়াদ শেষ", tone: "muted" },
  PENDING_PAYMENT: { en: "PENDING", bn: "অপেক্ষমাণ", tone: "warning" },
  PAYMENT_FAILED: { en: "FAILED", bn: "ব্যর্থ", tone: "danger" },
  REFUNDED: { en: "REFUNDED", bn: "রিফান্ড হয়েছে", tone: "primary" },
};
