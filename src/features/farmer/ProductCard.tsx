"use client";

import Image from "next/image";
import Link from "next/link";
import { LuLeaf } from "react-icons/lu";
import type { FarmerProduct, ProductStatus, ProductUnit } from "@/features/farmer/types";
import { useLanguage } from "@/lib/language";

export const PRODUCT_STATUS: Record<ProductStatus, { en: string; bn: string; style: string }> = {
  ACTIVE: { en: "ACTIVE", bn: "চালু", style: "bg-primary-soft text-primary" },
  DRAFT: { en: "DRAFT", bn: "খসড়া", style: "bg-bg text-muted" },
  OUT_OF_STOCK: { en: "OUT OF STOCK", bn: "স্টক শেষ", style: "bg-warning-soft text-mango" },
  ARCHIVED: { en: "ARCHIVED", bn: "আর্কাইভ", style: "bg-bg text-muted" },
};

export const UNITS: Record<ProductUnit, { en: string; bn: string }> = {
  KG: { en: "KG", bn: "কেজি" },
  MAUND: { en: "Maund", bn: "মণ" },
  DOZEN: { en: "Dozen", bn: "ডজন" },
  PIECE: { en: "Piece", bn: "পিস" },
  LITER: { en: "Liter", bn: "লিটার" },
};

export function ProductCard({ product }: Readonly<{ product: FarmerProduct }>) {
  const { t } = useLanguage();
  const unit = t(UNITS[product.unit].en, UNITS[product.unit].bn);
  const status = PRODUCT_STATUS[product.status];
  const blocked = product.moderationStatus === "BLOCKED";

  return (
    <Link
      href={`/farmer/products/${product.id}`}
      className="flex items-center gap-3 rounded-card border border-border bg-white p-3 shadow-[0_4px_12px_rgba(8,87,58,0.07)]"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-control bg-primary-soft text-primary">
        {product.primaryImageUrl ? (
          <Image src={product.primaryImageUrl} alt="" width={40} height={40} className="h-full w-full object-cover" />
        ) : (
          <LuLeaf className="h-5 w-5" aria-hidden />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{product.name}</span>
        <span className="block text-xs text-muted">
          ৳ {product.pricePerUnit.toFixed(2)} / {unit} · {product.availableQuantity} {unit}
          {product.lowStock && <span className="text-mango"> ({t("low", "কম")})</span>}
        </span>
      </span>
      <span
        className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-semibold ${
          blocked ? "bg-danger-soft text-danger" : status.style
        }`}
      >
        {blocked ? t("BLOCKED", "ব্লক করা") : t(status.en, status.bn)}
      </span>
    </Link>
  );
}