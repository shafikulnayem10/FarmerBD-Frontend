"use client";

import Link from "next/link";
import { LuCheck, LuStar } from "react-icons/lu";
import type { ProductFarmer, PublicFarmer } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";
import { placeBn } from "@/lib/locations";

export function FarmerCard({ farmer }: Readonly<{ farmer: ProductFarmer }>) {
  const { t } = useLanguage();
  const { data: profile } = useApi<PublicFarmer>(`/farmers/${farmer.id}/public-profile`);

  const name = farmer.farmName ?? t("Farm", "খামার");
  const place = [farmer.district && t(farmer.district, placeBn(farmer.district)), farmer.upazila].filter(Boolean).join(", ");

  return (
    <Link
      href={`/farmers/${farmer.id}`}
      className="flex h-full items-center gap-3 rounded-card border border-border bg-white p-4 hover:border-primary"
    >
      <span
        aria-hidden
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-panel bg-primary-soft text-xl font-bold text-primary"
      >
        {name.charAt(0).toUpperCase()}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-semibold">{name}</span>
        <span className="flex items-center gap-1 text-[13px] text-muted">
          <span className="truncate">{place}</span>
          {profile?.ratingAvg != null && (
            <span className="flex shrink-0 items-center gap-1">
              · <LuStar className="h-3 w-3 fill-current text-sun" aria-hidden />
              <span className="sr-only">{t("Rating", "রেটিং")}</span>
              {profile.ratingAvg.toFixed(1)}
            </span>
          )}
        </span>
        <span className="flex items-center gap-1 text-[13px] font-semibold text-primary">
          <LuCheck className="h-3.5 w-3.5" aria-hidden />
          {t("Verified farmer", "যাচাইকৃত কৃষক")}
        </span>
      </span>
    </Link>
  );
}