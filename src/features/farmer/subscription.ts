import type { BadgeTone } from "@/components/StatusBadge";

export type SubscriptionStatus = "PENDING_PAYMENT" | "ACTIVE" | "EXPIRED" | "CANCELLED" | "PAYMENT_FAILED";

export interface Plan {
  id: string;
  code: string;
  name: string;
  tier: "FREE" | "PREMIUM";
  priceBdt: number;
  durationDays: number | null;
  features: string[];
}

export interface Subscription {
  id: string;
  plan: { id: string; code?: string; name?: string };
  status: SubscriptionStatus;
  source: "PAYMENT" | "ADMIN_GRANT";
  startsAt: string | null;
  expiresAt: string | null;
  price: number;
  durationDays: number;
  createdAt: string;
}

export interface MySubscription {
  tier: "FREE" | "PREMIUM";
  current: Subscription | null;
  upcoming: Subscription[];
}

export interface Purchase {
  payment: { gatewayUrl: string | null; failureReason: string | null };
}

export const STATUS_LABELS: Record<SubscriptionStatus, { en: string; bn: string; tone: BadgeTone }> = {
  PENDING_PAYMENT: { en: "Payment pending", bn: "পেমেন্ট বাকি", tone: "warning" },
  ACTIVE: { en: "Active", bn: "চালু", tone: "primary" },
  EXPIRED: { en: "Expired", bn: "মেয়াদ শেষ", tone: "muted" },
  CANCELLED: { en: "Cancelled", bn: "বাতিল", tone: "muted" },
  PAYMENT_FAILED: { en: "Payment failed", bn: "পেমেন্ট ব্যর্থ", tone: "danger" },
};

const PLAN_BN: Record<string, string> = {
  FREE: "ফ্রি",
  PREMIUM_MONTHLY: "প্রিমিয়াম (৩০ দিন)",
  PREMIUM_YEARLY: "প্রিমিয়াম (৩৬৫ দিন)",
};

const FEATURE_BN: Record<string, string> = {
  "Sell on the marketplace": "মার্কেটপ্লেসে বিক্রি",
  "Last 30 days sales overview": "গত ৩০ দিনের বিক্রির সারসংক্ষেপ",
  "Top 5 products": "সেরা ৫টি পণ্য",
  "Low-stock list": "কম স্টকের তালিকা",
  "Average rating": "গড় রেটিং",
  "Full sales analytics up to 24 months": "২৪ মাস পর্যন্ত পূর্ণ বিক্রি বিশ্লেষণ",
  "Product comparison and demand class": "পণ্যের তুলনা ও চাহিদার ধরন",
  "Demand and price trends": "চাহিদা ও দামের ধারা",
  Seasonality: "মৌসুম",
  "Recommendations R1-R6": "পরামর্শ R1-R6",
  "CSV export": "CSV এক্সপোর্ট",
  "Everything in Premium (30 days)": "প্রিমিয়াম (৩০ দিন)-এর সবকিছু",
  "Lower price per day": "দিনপ্রতি কম দাম",
};

export function planName(plan: { code?: string; name?: string }, lang: "en" | "bn") {
  const name = plan.name ?? "Premium";
  return lang === "bn" ? (PLAN_BN[plan.code ?? ""] ?? name) : name;
}

export function featureText(feature: string, lang: "en" | "bn") {
  return lang === "bn" ? (FEATURE_BN[feature] ?? feature) : feature;
}
