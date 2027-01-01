import type { ProductUnit } from "@/features/buyer/types";

export const UNIT_LABELS: Record<ProductUnit, { en: string; bn: string }> = {
  KG: { en: "KG", bn: "কেজি" },
  MAUND: { en: "Maund", bn: "মণ" },
  DOZEN: { en: "Dozen", bn: "ডজন" },
  PIECE: { en: "Piece", bn: "পিস" },
  LITER: { en: "Liter", bn: "লিটার" },
};

export function formatMoney(amount: number) {
  return `৳ ${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}


const CATEGORY_BN: Record<string, string> = {
  "rice-and-grains": "চাল ও শস্য",
  vegetables: "সবজি",
  fruits: "ফল",
  pulses: "ডাল",
  spices: "মসলা",
  oilseeds: "তৈলবীজ",
  "potato-and-tubers": "আলু ও কন্দ",
  "jute-and-fibre": "পাট ও আঁশ",
  others: "অন্যান্য",
};

export function categoryNameBn(category: { name: string; slug: string }) {
  return CATEGORY_BN[category.slug] ?? category.name;
}