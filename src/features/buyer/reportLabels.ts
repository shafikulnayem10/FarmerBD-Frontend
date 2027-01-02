import type { BadgeTone } from "@/components/StatusBadge";
import type { ProductReport, ReportReason } from "@/features/buyer/types";

export const REPORT_REASONS: Record<ReportReason, { en: string; bn: string }> = {
  MISLEADING_PRICE: { en: "Misleading price", bn: "বিভ্রান্তিকর দাম" },
  INCORRECT_INFO: { en: "Incorrect information", bn: "ভুল তথ্য" },
  FAKE_OR_DUPLICATE: { en: "Fake or duplicate", bn: "ভুয়া বা ডুপ্লিকেট" },
  QUALITY_CONCERN: { en: "Quality concern", bn: "মান নিয়ে অভিযোগ" },
  SUSPICIOUS_SELLER: { en: "Suspicious seller", bn: "সন্দেহজনক বিক্রেতা" },
  INAPPROPRIATE_CONTENT: { en: "Inappropriate content", bn: "অনুপযুক্ত বিষয়বস্তু" },
  OTHER: { en: "Other", bn: "অন্যান্য" },
};

export const REPORT_STATUS: Record<ProductReport["status"], { en: string; bn: string; tone: BadgeTone }> = {
  PENDING: { en: "PENDING", bn: "অপেক্ষমাণ", tone: "warning" },
  UNDER_REVIEW: { en: "UNDER REVIEW", bn: "যাচাই চলছে", tone: "info" },
  RESOLVED: { en: "RESOLVED", bn: "সমাধান হয়েছে", tone: "primary" },
  REJECTED: { en: "REJECTED", bn: "প্রত্যাখ্যাত", tone: "danger" },
};
