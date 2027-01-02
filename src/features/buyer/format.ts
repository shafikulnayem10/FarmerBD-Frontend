import { formatMoney as moneyText } from "@/lib/money";
import type { ProductUnit } from "@/features/buyer/types";

export const UNIT_LABELS: Record<ProductUnit, { en: string; bn: string }> = {
  KG: { en: "KG", bn: "কেজি" },
  MAUND: { en: "Maund", bn: "মণ" },
  DOZEN: { en: "Dozen", bn: "ডজন" },
  PIECE: { en: "Piece", bn: "পিস" },
  LITER: { en: "Liter", bn: "লিটার" },
};

// The backend has English category names only.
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

/** 1250.5 becomes "1,250.5" */
export function formatQuantity(quantity: number) {
  return quantity.toLocaleString("en-US", { maximumFractionDigits: 3 });
}

export const MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  bn: ["জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে"],
};

const localDigits = (text: string, lang: "en" | "bn") =>
  lang === "bn" ? text.replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)]) : text;

/** Always Bangladesh time, so the server and the browser show the same day. */
export function formatDate(value: string, lang: "en" | "bn") {
  const date = new Date(new Date(value).getTime() + 6 * 60 * 60 * 1000);
  return localDigits(`${date.getUTCDate()} ${MONTHS[lang][date.getUTCMonth()]} ${date.getUTCFullYear()}`, lang);
}

/** "23 Dec, 10:12 AM" in Bangladesh time */
export function formatDateTime(value: string, lang: "en" | "bn") {
  const date = new Date(new Date(value).getTime() + 6 * 60 * 60 * 1000);
  const hour = date.getUTCHours();
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  const time = `${hour % 12 || 12}:${minutes} ${hour < 12 ? "AM" : "PM"}`;
  return localDigits(`${date.getUTCDate()} ${MONTHS[lang][date.getUTCMonth()]}, ${time}`, lang);
}

/** "\u00a0" is a space that never breaks the line, so ৳ and the number stay together. */
export function formatMoney(amount: number, options?: { whole?: boolean }) {
  return moneyText(amount, options).replace(" ", "\u00a0");
}
