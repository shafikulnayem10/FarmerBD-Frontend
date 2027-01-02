"use client";

import Link from "next/link";
import { useState } from "react";
import { LuTriangleAlert } from "react-icons/lu";
import { buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Pagination } from "@/components/Pagination";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { StatusBadge } from "@/components/StatusBadge";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { formatDate } from "@/features/buyer/format";
import { REPORT_REASONS, REPORT_STATUS } from "@/features/buyer/reportLabels";
import type { ProductReport } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

export function MyReports() {
  const { t, lang } = useLanguage();
  const [page, setPage] = useState(1);
  const { data: reports, meta, loading, error, reload } = useApi<ProductReport[]>(
    `/buyers/me/product-reports?limit=10&page=${page}`,
  );

  function content() {
    if (error) return <ErrorState message={error} onRetry={reload} />;
    if (!reports) {
      return (
        <SkeletonGroup label={t("Loading reports...", "রিপোর্ট লোড হচ্ছে...")}>
          {[1, 2, 3].map((box) => (
            <Skeleton key={box} className="h-[65px]" />
          ))}
        </SkeletonGroup>
      );
    }
    if (reports.length === 0) {
      return (
        <EmptyState
          size="small"
          icon={<LuTriangleAlert aria-hidden />}
          title={t("No reports", "কোনো রিপোর্ট নেই")}
          message={t(
            "You can report a wrong listing on its product page.",
            "কোনো পণ্যে সমস্যা থাকলে তার পেজ থেকে রিপোর্ট করতে পারেন।",
          )}
          action={
            <Link href="/marketplace" className={buttonClass()}>
              {t("Browse marketplace", "মার্কেটপ্লেস দেখুন")}
            </Link>
          }
        />
      );
    }
    return (
      <>
        <ul className="flex flex-col gap-3">
          {reports.map((report) => {
            const reason = REPORT_REASONS[report.reason];
            const status = REPORT_STATUS[report.status];
            return (
              <li
                key={report.id}
                className="flex items-center justify-between gap-3 rounded-card border border-border bg-white p-3"
              >
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold break-words">{report.productName ?? t("Product", "পণ্য")}</h2>
                  <p className="text-xs text-muted">
                    {t(reason.en, reason.bn)} · {formatDate(report.createdAt, lang)}
                  </p>
                </div>
                <StatusBadge tone={status.tone}>{t(status.en, status.bn)}</StatusBadge>
              </li>
            );
          })}
        </ul>
        <Pagination meta={meta} page={page} disabled={loading} onChange={setPage} />
      </>
    );
  }

  return (
    <BuyerShell title={{ en: "My product reports", bn: "আমার পণ্য রিপোর্ট" }} backHref="/account">
      <div className="flex max-w-[770px] flex-col gap-3">{content()}</div>
    </BuyerShell>
  );
}
