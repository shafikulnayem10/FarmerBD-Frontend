"use client";

import { categoryNameBn } from "@/features/buyer/format";
import { DISTRICTS, SORTS, type Sort } from "@/features/buyer/filters";
import type { Category } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";
import { placeBn } from "@/lib/locations";


export function CategoryOptions({ categories }: Readonly<{ categories: Category[] }>) {
  const { t } = useLanguage();
  return (
    <>
      <option value="">{t("All categories", "সব ক্যাটাগরি")}</option>
      {categories.map((category) => (
        <option key={category.id} value={category.slug}>
          {t(category.name, categoryNameBn(category))}
        </option>
      ))}
    </>
  );
}

export function DistrictOptions() {
  const { t } = useLanguage();
  return (
    <>
      <option value="">{t("All districts", "সব জেলা")}</option>
      {DISTRICTS.map((district) => (
        <option key={district} value={district}>
          {t(district, placeBn(district))}
        </option>
      ))}
    </>
  );
}

export function SortOptions() {
  const { t } = useLanguage();
  return (Object.keys(SORTS) as Sort[]).map((sort) => (
    <option key={sort} value={sort}>
      {t(SORTS[sort].en, SORTS[sort].bn)}
    </option>
  ));
}