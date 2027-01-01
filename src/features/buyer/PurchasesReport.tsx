"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { LuChartColumn } from "react-icons/lu";
import { buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { BuyerShell } from "@/features/buyer/BuyerShell";
import { formatDate, formatMoney } from "@/features/buyer/format";
import { listBadge } from "@/features/buyer/orderStatus";
import { fillGaps, moneySpent, PERIODS, periodRange, type PeriodKey } from "@/features/buyer/purchases";
import type { BuyerOrder, PurchasesAnswer } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const PurchasesCharts = dynamic(() => import("@/features/buyer/PurchasesCharts"), {
  ssr: false,
  loading: () => <Skeleton className="h-64 animate-pulse" />,
});

function Figure({ label, value, note }: Readonly<{ label: string; value: string; note: string }>) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-card border border-border bg-white p-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="text-2xl font-bold break-words">{value}</p>
      <p className="text-[11px] text-muted">{note}</p>
    </div>
  );
}

export function PurchasesReport() {
  const { t, lang } = useLanguage();
  const [period, setPeriod] = useState<PeriodKey>("30d");
  const [now] = useState(() => Date.now()); // the time when the page opened
  const byMonth = period === "12m";
  const { from, to } = periodRange(period, now);

  // The report gives the totals, the order list gives the single orders.
  const report = useApi<PurchasesAnswer>(
    `/reports/me/purchases?from=${from}&to=${to}&groupBy=${byMonth ? "month" : "day"}`,
  );
  const firstMoment = new Date(`${from}T00:00:00+06:00`).toISOString();
  const orders = useApi<BuyerOrder[]>(`/buyers/me/orders?limit=10&from=${firstMoment}`);

  function content() {
    if (orders.loading) {
      return (
        <SkeletonGroup label={t("Loading report...", "রিপোর্ট লোড হচ্ছে...")}>
          <div className="grid grid-cols-2 gap-2">
            <Skeleton className="h-[95px]" />
            <Skeleton className="h-[95px]" />
          </div>
          <Skeleton className="h-64" />
          <Skeleton className="h-[130px]" />
        </SkeletonGroup>
      );
    }
    if (orders.error || !orders.data) return <ErrorState message={orders.error} onRetry={orders.reload} />;

    if (orders.data.length === 0) {
      return (
        <EmptyState
          size="small"
          icon={<LuChartColumn aria-hidden />}
          title={t("No orders in this period", "এই সময়ে কোনো অর্ডার নেই")}
          message={t("Choose a longer period, or order something.", "বড় সময় বাছাই করুন, বা কিছু অর্ডার করুন।")}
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
        {report.loading && <Skeleton className="h-[95px] animate-pulse" />}
        {report.error && <ErrorState message={report.error} onRetry={report.reload} />}
        {!report.loading && report.data && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <Figure
                label={t("Total spent", "মোট খরচ")}
                value={formatMoney(moneySpent(report.data), { whole: true })}
                note={t("without cancelled and rejected", "বাতিল ও প্রত্যাখ্যাত ছাড়া")}
              />
              <Figure label={t("Orders", "অর্ডার")} value={String(report.data.summary.orders)} note={lastText} />
            </div>
            <PurchasesCharts
              points={fillGaps(report.data, byMonth)}
              byMonth={byMonth}
              byStatus={report.data.summary.byStatus}
            />
          </>
        )}

        <section className="rounded-card border border-border bg-white px-3 py-1.5">
          <h2 className="sr-only">{t("Orders", "অর্ডার")}</h2>
          <ul>
            {orders.data.map((order) => {
              const stopped = order.status === "CANCELLED" || order.status === "REJECTED";
              const badge = listBadge(order);
              return (
                <li key={order.id}>
                  <Link
                    href={`/orders/${order.id}`}
                    className="flex min-h-9 items-center justify-between gap-3 text-sm hover:underline"
                  >
                    <span className="min-w-0 text-muted">
                      {order.orderNumber} · {formatDate(order.createdAt, lang)}
                      {stopped && ` · ${t(badge.en, badge.bn).toLowerCase()}`}
                    </span>
                    <span className={stopped ? "text-muted line-through" : "font-medium"}>
                      {formatMoney(order.totalAmount)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
        {orders.meta && orders.meta.total > orders.data.length && (
          <Link href="/orders" className={buttonClass({ variant: "ghost", className: "self-center" })}>
            {t("See all orders", "সব অর্ডার দেখুন")}
          </Link>
        )}
      </>
    );
  }

  const last = PERIODS.find((item) => item.key === period)!.last;
  const lastText = t(last.en, last.bn);

  return (
    <BuyerShell title={{ en: "Purchases report", bn: "কেনাকাটার রিপোর্ট" }} backHref="/account">
      <div className="flex max-w-[920px] flex-col gap-3">
        <div role="group" aria-label={t("Period", "সময়কাল")} className="flex flex-wrap gap-2">
          {PERIODS.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={item.key === period}
              onClick={() => setPeriod(item.key)}
              className={`relative h-[34px] rounded-full border px-3 text-sm font-medium after:absolute after:inset-x-0 after:-inset-y-[5px] ${
                item.key === period ? "border-primary bg-primary text-white" : "border-border bg-white hover:bg-primary-soft!"
              }`}
            >
              {t(item.en, item.bn)}
            </button>
          ))}
        </div>
        {content()}
      </div>
    </BuyerShell>
  );
}
