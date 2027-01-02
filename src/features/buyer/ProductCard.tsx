"use client";

import Image from "next/image";
import Link from "next/link";
import { LuArrowRight, LuCheck, LuLeaf, LuStar } from "react-icons/lu";
import { formatMoney, UNIT_LABELS } from "@/features/buyer/format";
import type { PublicProduct } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";
import { placeBn } from "@/lib/locations";

interface ProductCardProps {
  product: PublicProduct;
  /** True for the first cards on a page: the photo is on the screen at once, so it must not wait. */
  eager?: boolean;
}

export function ProductCard({ product, eager = false }: Readonly<ProductCardProps>) {
  const { t } = useLanguage();
  const unit = UNIT_LABELS[product.unit];
  const district = product.farmer?.district;
  const place = [product.farmer?.farmName, district && t(district, placeBn(district))].filter(Boolean).join(" · ");

  return (
    <Link
      href={`/products/${product.id}`}
      className="flex h-full flex-col overflow-hidden rounded-card border border-border bg-white hover:border-primary"
    >
      <span className="relative flex h-[118px] items-center justify-center bg-primary-soft text-primary">
        {product.primaryImageUrl ? (
          <Image
            src={product.primaryImageUrl}
            alt=""
            fill
            loading={eager ? "eager" : "lazy"}
            sizes="(min-width: 768px) 300px, 50vw"
            className="object-cover"
          />
        ) : (
          <LuLeaf className="h-8 w-8" aria-hidden />
        )}
        {product.status === "OUT_OF_STOCK" && (
          <span className="absolute left-2 top-2 rounded-full bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning">
            {t("Out of stock", "স্টক শেষ")}
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-0.5 p-2">
        <span className="truncate text-sm font-semibold">{product.name}</span>
        <span className="text-[15px] font-bold text-primary">
          {formatMoney(product.pricePerUnit)} / {t(unit.en, unit.bn)}
        </span>
        <span className="truncate text-xs text-muted">{place}</span>
        <span className="mt-auto flex flex-wrap items-center justify-between gap-1 text-xs">
          {product.ratingCount > 0 ? (
            <span className="flex items-center gap-1 font-medium">
              <LuStar className="h-3 w-3 fill-current" aria-hidden />
              <span className="sr-only">{t("Rating", "রেটিং")}</span>
              {product.ratingAvg.toFixed(1)} ({product.ratingCount})
            </span>
          ) : (
            <span className="text-muted">{t("No reviews", "রিভিউ নেই")}</span>
          )}
          {product.farmer?.verified && (
            <span className="flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
              <LuCheck className="h-3 w-3" aria-hidden />
              {t("Verified", "যাচাইকৃত")}
            </span>
          )}
        </span>
        <span className="mt-1 flex h-8 items-center justify-center gap-1 rounded-full bg-primary text-xs font-semibold text-white">
          {t("View details", "বিস্তারিত দেখুন")}
          <LuArrowRight className="h-3 w-3" aria-hidden />
        </span>
      </span>
    </Link>
  );
}