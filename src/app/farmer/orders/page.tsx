"use client";

import { useState } from "react";
import { LuPackage, LuSearch } from "react-icons/lu";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import type { FarmerOrder, OrderStatus } from "@/features/farmer/orderTypes";
import { ORDER_STATUS, OrderCard } from "@/features/farmer/OrderCard";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const PAGE_SIZE = 10;
const FILTERS = ["", ...(Object.keys(ORDER_STATUS) as OrderStatus[])] as const;
const PAGE_BUTTON = "min-h-11 rounded-control border border-border bg-white px-4 disabled:opacity-50";

export default function FarmerOrdersPage() {
  const { t } = useLanguage();
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [page, setPage] = useState(1);

  const query = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
  if (status) query.set("status", status);

  const { data: orders, meta, loading, error, reload } = useApi<FarmerOrder[]>(`/farmers/me/orders?${query}`);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-3">
      <div
        role="group"
        aria-label={t("Filter by status", "অবস্থা অনুযায়ী দেখুন")}
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0"
      >
        {FILTERS.map((value) => (
          <button
            key={value || "ALL"}
            type="button"
            aria-pressed={status === value}
            onClick={() => {
              setStatus(value);
              setPage(1);
            }}
            className={`min-h-9 shrink-0 rounded-full border px-3 text-sm ${
              status === value ? "border-primary bg-primary font-semibold text-white" : "border-border bg-white"
            }`}
          >
            {value ? t(ORDER_STATUS[value].en, ORDER_STATUS[value].bn) : t("All", "সব")}
          </button>
        ))}
      </div>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !orders || (loading && orders.length === 0) ? (
        <SkeletonGroup label={t("Loading orders...", "অর্ডার লোড হচ্ছে...")}>
          {[1, 2, 3, 4].map((row) => (
            <Skeleton key={row} className="h-20" />
          ))}
        </SkeletonGroup>
      ) : orders.length === 0 && status ? (
        <EmptyState
          icon={<LuSearch aria-hidden />}
          title={t("No orders match", "কোনো অর্ডার মেলেনি")}
          message={t("There are no orders with this status.", "এই অবস্থার কোনো অর্ডার নেই।")}
          action={
            <Button
              className="min-w-45"
              onClick={() => {
                setStatus("");
                setPage(1);
              }}
            >
              {t("Show all orders", "সব অর্ডার দেখুন")}
            </Button>
          }
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<LuPackage aria-hidden />}
          title={t("No orders yet", "এখনো কোনো অর্ডার নেই")}
          message={t("Orders from buyers will show up here.", "ক্রেতাদের অর্ডার এখানে দেখা যাবে।")}
        />
      ) : (
        <ul className={`flex flex-col gap-3 ${loading ? "opacity-60" : ""}`}>
          {orders.map((order) => (
            <li key={order.id}>
              <OrderCard order={order} />
            </li>
          ))}
        </ul>
      )}

      {!error && meta && meta.totalPages > 1 && (
        <nav aria-label={t("Pages", "পাতা")} className="flex items-center justify-center gap-4 text-sm">
          <button type="button" disabled={page <= 1 || loading} onClick={() => setPage(page - 1)} className={PAGE_BUTTON}>
            {t("Previous", "আগের")}
          </button>
          <span>
            {t("Page", "পাতা")} {page} / {meta.totalPages}
          </span>
          <button type="button" disabled={page >= meta.totalPages || loading} onClick={() => setPage(page + 1)} className={PAGE_BUTTON}>
            {t("Next", "পরের")}
          </button>
        </nav>
      )}
    </div>
  );
}