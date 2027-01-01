"use client";

import Image from "next/image";
import Link from "next/link";
import { LuLeaf } from "react-icons/lu";
import { StatusBadge, type BadgeTone } from "@/components/StatusBadge";
import type { FarmerProduct, ProductStatus, ProductUnit } from "@/features/farmer/types";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/money";

export const PRODUCT_STATUS: Record<ProductStatus, { en: string; bn: string; tone: BadgeTone }> = {
  ACTIVE: { en: "ACTIVE", bn: "চালু", tone: "primary" },
  DRAFT: { en: "DRAFT", bn: "খসড়া", tone: "muted" },
  OUT_OF_STOCK: { en: "OUT OF STOCK", bn: "স্টক শেষ", tone: "warning" },
  ARCHIVED: { en: "ARCHIVED", bn: "আর্কাইভ", tone: "muted" },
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
      className="flex items-center gap-3 rounded-card border border-border bg-white p-3"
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
          {formatMoney(product.pricePerUnit)} / {unit} · {product.availableQuantity} {unit}
          {product.lowStock && <span className="text-warning"> ({t("low", "কম")})</span>}
        </span>
      </span>
      <StatusBadge tone={blocked ? "danger" : status.tone}>
        {blocked ? t("BLOCKED", "ব্লক করা") : t(status.en, status.bn)}
      </StatusBadge>
    </Link>
  );
}