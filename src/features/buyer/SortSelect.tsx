"use client";

import { useRouter } from "next/navigation";
import { SortOptions } from "@/features/buyer/FilterOptions";
import { marketplaceLink, SORTS, type Filters, type Sort } from "@/features/buyer/filters";
import { useLanguage } from "@/lib/language";


export function SortSelect({ filters }: Readonly<{ filters: Filters }>) {
  const { t } = useLanguage();
  const router = useRouter();
  const current = SORTS[filters.sort];

  return (
    <label className="relative flex min-h-11 items-center rounded-control font-semibold text-primary focus-within:outline-2 md:hidden">
      {t("Sort", "সাজান")}: {t(current.en, current.bn)} ▾
      <select
        value={filters.sort}
        aria-label={t("Sort", "সাজান")}
        onChange={(event) =>
          router.push(marketplaceLink(filters, { sort: event.target.value as Sort }), { scroll: false })
        }
        className="absolute inset-0 w-full cursor-pointer text-base opacity-0"
      >
        <SortOptions />
      </select>
    </label>
  );
}