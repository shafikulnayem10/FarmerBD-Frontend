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

/** Account and verification statuses. */
export const STATUSES: Record<string, { en: string; bn: string; tone: BadgeTone }> = {
  ACTIVE: { en: "ACTIVE", bn: "চলমান", tone: "primary" },
  SUSPENDED: { en: "SUSPENDED", bn: "স্থগিত", tone: "danger" },
  PENDING: { en: "PENDING", bn: "অপেক্ষমাণ", tone: "warning" },
  VERIFIED: { en: "VERIFIED", bn: "যাচাইকৃত", tone: "primary" },
  REJECTED: { en: "REJECTED", bn: "প্রত্যাখ্যাত", tone: "danger" },
};
