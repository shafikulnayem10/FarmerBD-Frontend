import { z } from "zod";
import type { BuyerType } from "@/features/buyer/types";
import { BD_LOCATIONS } from "@/lib/locations";

type Translate = (en: string, bn: string) => string;

export const BUYER_TYPES: Record<BuyerType, { en: string; bn: string }> = {
  INDIVIDUAL: { en: "Individual", bn: "ব্যক্তিগত" },
  RETAILER: { en: "Retailer", bn: "খুচরা বিক্রেতা" },
  RESTAURANT: { en: "Restaurant", bn: "রেস্টুরেন্ট" },
  WHOLESALER: { en: "Wholesaler", bn: "পাইকারি বিক্রেতা" },
};

const maxText = (t: Translate, limit: number) => t(`At most ${limit} characters`, `সর্বোচ্চ ${limit} অক্ষর`);

/** Accepts 01712345678, 01712-345678 and +8801712345678, the same as the backend. */
const phone = (t: Translate) =>
  z
    .string()
    .transform((value) => value.replace(/[\s-]/g, "").replace(/^\+?88(?=01)/, ""))
    .pipe(z.string().regex(/^01[3-9]\d{8}$/, t("Use a number like 01712345678", "01712345678-এর মতো নম্বর লিখুন")));

export function profileSchema(t: Translate) {
  return z.object({
    businessName: z.string().trim().max(100, maxText(t, 100)),
    buyerType: z.enum(["INDIVIDUAL", "RETAILER", "RESTAURANT", "WHOLESALER"]),
    phone: phone(t),
  });
}

export function addressSchema(t: Translate) {
  const text = (limit: number) => z.string().trim().min(1, t("Required", "আবশ্যক")).max(limit, maxText(t, limit));

  return z
    .object({
      label: text(50),
      recipientName: text(100),
      phone: phone(t),
      division: z.string().min(1, t("Select a division", "বিভাগ বাছাই করুন")),
      district: z.string().min(1, t("Select a district", "জেলা বাছাই করুন")),
      upazila: text(100),
      addressLine: text(255),
      isDefault: z.boolean(),
    })
    .refine((value) => BD_LOCATIONS[value.division]?.includes(value.district), {
      path: ["district"],
      message: t("This district is not in the selected division", "এই জেলাটি বাছাই করা বিভাগে নেই"),
    });
}

export const errorText = (reason: unknown, t: Translate) =>
  reason instanceof Error ? reason.message : t("Something went wrong.", "কিছু একটা সমস্যা হয়েছে।");
