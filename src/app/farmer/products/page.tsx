"use client";

import Link from "next/link";
import { useState } from "react";
import { LuLeaf, LuPlus } from "react-icons/lu";
import { PRODUCT_STATUS, ProductCard } from "@/features/farmer/ProductCard";
import type { FarmerProduct, ProductStatus } from "@/features/farmer/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";
import { useDebounce } from "@/lib/useDebounce";

const PAGE_SIZE = 10;
const FILTERS = ["", "ACTIVE", "DRAFT", "OUT_OF_STOCK", "ARCHIVED"] as const;
const MAIN_BUTTON =
  "flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-linear-to-r from-primary to-primary-deep px-6 font-semibold text-white";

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
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-8 text-center">
        <span className="flex h-[88px] w-[88px] items-center justify-center rounded-full bg-linear-to-br from-primary-soft to-[#8fd8a6] text-primary">
          <LuLeaf className="h-9 w-9" aria-hidden />
        </span>
        <h2 className="mt-6 text-xl font-bold">{t("No products yet", "এখনো কোনো পণ্য নেই")}</h2>
        <p className="text-sm text-muted">{t("Add your first product to start selling.", "বিক্রি শুরু করতে প্রথম পণ্য যোগ করুন।")}</p>
        <Link href="/farmer/products/new" className={MAIN_BUTTON}>
          {t("Add your first product", "প্রথম পণ্য যোগ করুন")}
        </Link>
      </div>
    );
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
        <div className="flex flex-col items-start gap-3">
          <p role="alert" className="text-danger">{error}</p>
          <button type="button" onClick={reload} className="min-h-11 rounded-control bg-primary px-4 font-semibold text-white">
            {t("Try again", "আবার চেষ্টা করুন")}
          </button>
        </div>
      ) : !products ? (
        <div role="status" className="flex animate-pulse flex-col gap-3">
          <span className="sr-only">{t("Loading products...", "পণ্য লোড হচ্ছে...")}</span>
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="h-16 rounded-card bg-border" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <p className="py-8 text-center text-muted">
          {loading ? t("Loading products...", "পণ্য লোড হচ্ছে...") : t("No products match.", "কোনো পণ্য মেলেনি।")}
        </p>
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
            className="min-h-11 rounded-full border border-border bg-white px-4 disabled:opacity-50"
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
            className="min-h-11 rounded-full border border-border bg-white px-4 disabled:opacity-50"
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