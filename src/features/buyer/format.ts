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