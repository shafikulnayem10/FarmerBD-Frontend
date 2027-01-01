"use client";

import Link from "next/link";
import { useState } from "react";
import { LuLeaf, LuPlus, LuSearch } from "react-icons/lu";
import { Button, buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { PRODUCT_STATUS, ProductCard } from "@/features/farmer/ProductCard";
import type { FarmerProduct, ProductStatus } from "@/features/farmer/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";
import { useDebounce } from "@/lib/useDebounce";

const PAGE_SIZE = 10;
const FILTERS = ["", "ACTIVE", "DRAFT", "OUT_OF_STOCK", "ARCHIVED"] as const;
const MAIN_BUTTON =
  "flex min-h-11 w-full items-center justify-center gap-2 rounded-control bg-primary hover:bg-primary-deep px-6 font-semibold text-white";

export default function FarmerProductsPage() {
  const { t } = useLanguage();
  const [status, setStatus] = useState<ProductStatus | "">("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const searchText = useDebounce(search.trim()); 

  const query = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
  if (status) query.set("status", status);
  if (searchText) query.set("search", searchText);

  const { data: products, meta, loading, error, reload } = useApi<FarmerProduct[]>(`/farmers/me/products?${query}`);

  const filtering = Boolean(status || search);
  const noProductsYet = !filtering && !loading && !error && meta?.total === 0;

  if (noProductsYet) {
    return (
      <EmptyState
        size="small"
        icon={<LuLeaf aria-hidden />}
        title={t("No products yet", "এখনো কোনো পণ্য নেই")}
        message={t("Add your first product to start selling.", "বিক্রি শুরু করতে প্রথম পণ্য যোগ করুন।")}
        action={
          <Link href="/farmer/products/new" className={buttonClass({ className: "min-w-45" })}>
            {t("Add your first product", "প্রথম পণ্য যোগ করুন")}
          </Link>
        }
      />
    );
  }

  function clearFilters() {
    setStatus("");
    setSearch("");
    setPage(1);
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-11rem)] w-full max-w-4xl flex-col gap-3 md:min-h-[calc(100dvh-8rem)]">
      <label className="flex flex-col gap-1 text-sm">
        {t("Search", "খুঁজুন")}
        <input
          type="search"
          value={search}
          maxLength={100}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder={t("Search my products", "আমার পণ্য খুঁজুন")}
          className="min-h-11 rounded-control border border-border bg-white px-3 text-base"
        />
      </label>

      <div role="group" aria-label={t("Filter by status", "অবস্থা অনুযায়ী দেখুন")} className="flex flex-wrap gap-2">
        {FILTERS.map((value) => (
          <button
            key={value || "ALL"}
            type="button"
            aria-pressed={status === value}
            onClick={() => {
              setStatus(value);
              setPage(1);
            }}
            className={`min-h-9 rounded-full border px-3 text-sm ${
              status === value ? "border-primary bg-primary font-semibold text-white" : "border-border bg-white"
            }`}
          >
            {value ? t(PRODUCT_STATUS[value].en, PRODUCT_STATUS[value].bn) : t("All", "সব")}
          </button>
        ))}
      </div>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !products || (loading && products.length === 0) ? (
        <SkeletonGroup label={t("Loading products...", "পণ্য লোড হচ্ছে...")}>
          {[1, 2, 3, 4].map((row) => (
            <Skeleton key={row} className="h-16" />
          ))}
        </SkeletonGroup>
      ) : products.length === 0 ? (
        <EmptyState
          icon={<LuSearch aria-hidden />}
          title={t("No products match", "কোনো পণ্য মেলেনি")}
          message={t("Try clearing your filters.", "ফিল্টার মুছে আবার দেখুন।")}
          action={
            <Button className="min-w-45" onClick={clearFilters}>
              {t("Clear filters", "ফিল্টার মুছুন")}
            </Button>
          }
        />
      ) : (
        <ul className={`flex flex-col gap-3 ${loading ? "opacity-60" : ""}`}>
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}

      {!error && meta && meta.totalPages > 1 && (
        <nav aria-label={t("Pages", "পাতা")} className="flex items-center justify-center gap-4 text-sm">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage(page - 1)}
            className="min-h-11 rounded-control border border-border bg-white px-4 disabled:opacity-50"
          >
            {t("Previous", "আগের")}
          </button>
          <span>
            {t("Page", "পাতা")} {page} / {meta.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= meta.totalPages || loading}
            onClick={() => setPage(page + 1)}
            className="min-h-11 rounded-control border border-border bg-white px-4 disabled:opacity-50"
          >
            {t("Next", "পরের")}
          </button>
        </nav>
      )}

      {/* Stays at the bottom; on a phone it sits above the tabs */}
      <div className="sticky bottom-16 -mx-4 mt-auto border-t border-border bg-white p-3 md:bottom-4 md:mx-0 md:rounded-card md:border">
        <Link href="/farmer/products/new" className={MAIN_BUTTON}>
          <LuPlus className="h-5 w-5" aria-hidden />
          {t("Add product", "পণ্য যোগ করুন")}
        </Link>
      </div>
    </div>
  );
}