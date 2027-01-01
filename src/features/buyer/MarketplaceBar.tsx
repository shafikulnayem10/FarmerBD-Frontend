"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LuFilter } from "react-icons/lu";
import { CategoryOptions, DistrictOptions, SortOptions } from "@/features/buyer/FilterOptions";
import { marketplaceLink, type Filters, type Sort } from "@/features/buyer/filters";
import { categoryNameBn } from "@/features/buyer/format";
import { SelectField } from "@/features/buyer/SelectField";
import type { Category } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";
import { useDebounce } from "@/lib/useDebounce";

function SearchField({ filters }: Readonly<{ filters: Filters }>) {
  const { t } = useLanguage();
  const router = useRouter();
  const [text, setText] = useState(filters.search);
  const [urlSearch, setUrlSearch] = useState(filters.search);
  const debounced = useDebounce(text);

 
  if (filters.search !== urlSearch) {
    setUrlSearch(filters.search);
    if (filters.search !== debounced.trim()) setText(filters.search);
  }

 
  useEffect(() => {
    if (text === debounced && debounced.trim() !== filters.search) {
      router.replace(marketplaceLink(filters, { search: debounced.trim() }), { scroll: false });
    }
  }, [text, debounced, filters, router]);

  return (
    <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-medium">
      {t("Search", "খুঁজুন")}
      <input
        type="search"
        value={text}
        maxLength={100}
        onChange={(event) => setText(event.target.value)}
        placeholder={t("Search rice, mango, potato…", "চাল, আম, আলু খুঁজুন…")}
        className="h-11 w-full rounded-control border border-border bg-white px-3 text-base font-normal"
      />
    </label>
  );
}


export function MarketplaceBar({ filters }: Readonly<{ filters: Filters }>) {
  const { t } = useLanguage();
  const router = useRouter();
  const { data } = useApi<Category[]>("/categories");
  const categories = data ?? [];

  const change = (value: Partial<Filters>) => router.push(marketplaceLink(filters, value), { scroll: false });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-end gap-2 md:grid md:grid-cols-2 md:gap-3 md:rounded-2xl md:border md:border-border md:bg-white md:p-4 lg:grid-cols-4">
        <SearchField filters={filters} />

        <Link
          href={marketplaceLink(filters, {}, "/marketplace/filters")}
          aria-label={t("Filters", "ফিল্টার")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-primary text-white hover:bg-primary-deep md:hidden"
        >
          <LuFilter className="h-5 w-5" aria-hidden />
        </Link>

        <div className="hidden md:contents">
          <SelectField
            label={t("Category", "ক্যাটাগরি")}
            value={filters.category}
            onChange={(event) => change({ category: event.target.value })}
          >
            <CategoryOptions categories={categories} />
          </SelectField>
          <SelectField
            label={t("District", "জেলা")}
            value={filters.district}
            onChange={(event) => change({ district: event.target.value })}
          >
            <DistrictOptions />
          </SelectField>
          <SelectField
            label={t("Sort", "সাজান")}
            value={filters.sort}
            onChange={(event) => change({ sort: event.target.value as Sort })}
          >
            <SortOptions />
          </SelectField>
        </div>
      </div>

      {}
      <nav
        aria-label={t("Category", "ক্যাটাগরি")}
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 text-sm font-medium md:hidden"
      >
        {[{ id: "all", slug: "", name: "All" }, ...categories].map((category) => (
          <Link
            key={category.id}
            href={marketplaceLink(filters, { category: category.slug })}
            scroll={false}
            aria-current={filters.category === category.slug ? "true" : undefined}
            className={`flex h-[34px] shrink-0 items-center rounded-full border px-3 ${
              filters.category === category.slug ? "border-primary bg-primary text-white" : "border-border bg-white"
            }`}
          >
            {category.slug ? t(category.name, categoryNameBn(category)) : t("All", "সব")}
          </Link>
        ))}
      </nav>
    </div>
  );
}