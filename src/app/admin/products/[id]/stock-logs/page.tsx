"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Pagination } from "@/components/Pagination";
import { BackLink } from "@/features/admin/BackLink";
import { DataTable } from "@/features/admin/DataTable";
import { useFormat } from "@/features/admin/format";
import type { AdminProduct, StockLog } from "@/features/admin/moderationTypes";
import { usePageTitle } from "@/features/admin/pageTitle";
import { useAdminList, useAdminRecord } from "@/features/admin/useAdminList";
import { UNIT_LABELS } from "@/features/buyer/format";
import { useLanguage } from "@/lib/language";

const REASONS: Record<string, { en: string; bn: string }> = {
  ORDER_RESERVED: { en: "Order", bn: "অর্ডার" },
  ORDER_RESTORED: { en: "Order cancelled", bn: "অর্ডার বাতিল" },
  MANUAL_UPDATE: { en: "Farmer update", bn: "কৃষকের হালনাগাদ" },
};

export default function AdminStockLogsPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const { number, day } = useFormat();
  const { setPage, ...list } = useAdminList<StockLog>(`/admin/products/${id}/stock-logs`);
  // The logs have no product name or unit.
  const { record: product } = useAdminRecord<AdminProduct>("/admin/products", id);
  const title = t("Stock logs", "স্টক লগ");
  usePageTitle(product ? `${title} · ${product.name}` : title);

  const unit = product ? ` ${t(UNIT_LABELS[product.unit].en, UNIT_LABELS[product.unit].bn)}` : "";

  function reason(log: StockLog) {
    const name = REASONS[log.reason] ? t(REASONS[log.reason].en, REASONS[log.reason].bn) : log.reason;
    if (log.referenceType !== "ORDER") return name;
    return <Link href={`/admin/orders/${log.referenceId}`} className="hover:text-primary hover:underline">{name}</Link>;
  }

  return (
    <>
      <BackLink href="/admin/products" />
      <DataTable
        list={list}
        emptyTitle={t("No stock changes yet", "এখনো স্টকের কোনো পরিবর্তন নেই")}
        columns={[
          { label: t("Date", "তারিখ"), width: "w-[17%]", cell: (log) => day(log.createdAt) },
          {
            label: t("Change", "পরিবর্তন"),
            width: "w-[14%]",
            keepWords: true,
            cell: (log) => `${log.change < 0 ? "−" : "+"}${number(Math.abs(log.change))}${unit}`,
          },
          { label: t("Reason", "কারণ"), width: "w-[55%]", cell: reason },
          { label: t("After", "পরে"), width: "w-[14%]", keepWords: true, cell: (log) => `${number(log.newQuantity)}${unit}` },
        ]}
      />
      <Pagination meta={list.meta} page={list.page} disabled={list.loading} onChange={setPage} />
    </>
  );
}
