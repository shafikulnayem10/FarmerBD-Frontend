"use client";

import { useState } from "react";
import { ErrorState } from "@/components/ErrorState";
import { Input } from "@/components/FormFields";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import type { MonthlyOrdersReport, PlatformAnalytics } from "@/features/admin/dashboardTypes";
import { lastMonths, todayInDhaka, useFormat } from "@/features/admin/format";
import { useLanguage } from "@/lib/language";
import { useApi } from "@/lib/useApi";

const MAX_DAYS = 732; // the backend accepts at most 24 months
const LABELS = 6; // how many month names fit under the bars on a phone

/** Every month of the period as "2026-12", so a month without orders still has a place. */
function monthsBetween(from: string, to: string) {
  const [year, month] = from.split("-").map(Number);
  const [lastYear, lastMonth] = to.split("-").map(Number);
  return Array.from({ length: (lastYear - year) * 12 + lastMonth - month + 1 }, (_, index) =>
    new Date(Date.UTC(year, month - 1 + index, 1)).toISOString().slice(0, 7),
  );
}

export default function AdminAnalyticsPage() {
  const { t } = useLanguage();
  const [from, setFrom] = useState(() => `${lastMonths(4)[0]}-01`);
  const [to, setTo] = useState(todayInDhaka);

  // Checked here too, so half-typed dates do not use up the hourly limit of the report.
  const days = (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
  const pick = t("Choose a date", "তারিখ বাছাই করুন");
  let rangeError = "";
  if (from && to && days < 1) rangeError = t("Must not be before the start", "শুরুর আগের তারিখ হবে না");
  else if (from && to && days > MAX_DAYS) rangeError = t("The period can be at most 24 months", "সময়কাল সর্বোচ্চ ২৪ মাস");

  return (
    <div className="mx-auto flex w-full max-w-[600px] flex-col gap-4 md:rounded-panel md:border md:border-border md:bg-white md:p-7">
      <div className="grid items-start gap-4 md:grid-cols-2 md:gap-3">
        <Input type="date" label={t("From", "শুরু")} value={from} error={from ? "" : pick} onChange={(event) => setFrom(event.target.value)} />
        <Input type="date" label={t("To", "শেষ")} value={to} error={to ? rangeError : pick} onChange={(event) => setTo(event.target.value)} />
      </div>
      {from && to && !rangeError && <Figures from={from} to={to} />}
    </div>
  );
}

function Figures({ from, to }: Readonly<{ from: string; to: string }>) {
  const { t } = useLanguage();
  const { number, moneyShort, month } = useFormat();
  const platform = useApi<PlatformAnalytics>(`/admin/analytics/platform?from=${from}&to=${to}`);
  const report = useApi<MonthlyOrdersReport>(`/admin/reports/orders?from=${from}&to=${to}&groupBy=month`);

  const error = platform.error || report.error;
  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          platform.reload();
          report.reload();
        }}
      />
    );
  }
  // While new dates load, the old figures would stand under the wrong period.
  if (platform.loading || report.loading || !platform.data || !report.data) {
    return (
      <SkeletonGroup label={t("Loading...", "লোড হচ্ছে...")}>
        <Skeleton className="h-24" />
        <Skeleton className="h-64" />
      </SkeletonGroup>
    );
  }

  const { orders } = platform.data;
  const { rows } = report.data;
  const tiles = [
    [t("Orders", "অর্ডার"), number(orders.total)],
    [t("Order value", "অর্ডারের মূল্য"), moneyShort(orders.completedGoodsValue)],
    [t("Active farmers", "সক্রিয় কৃষক"), number(orders.sellingFarmers)],
    [t("Active buyers", "সক্রিয় ক্রেতা"), number(orders.buyingBuyers)],
  ];
  const bars = monthsBetween(from, to).map((key) => ({
    key,
    count: Number(rows.find((row) => row.period.startsWith(key))?.orders ?? 0),
  }));
  const highest = Math.max(1, ...bars.map((bar) => bar.count));
  const step = Math.ceil(bars.length / LABELS);
  const gap = bars.length > LABELS ? "gap-1" : "gap-6";

  return (
    <>
      <div className="grid grid-cols-2 items-center gap-4 md:grid-cols-4">
        {tiles.map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col gap-0.5 rounded-card border border-border bg-white p-3">
            <span className="text-xs font-medium text-muted">{label}</span>
            <span className="break-words text-2xl font-bold">{value}</span>
            <span className="text-xs text-muted">{t("in period", "এই সময়ে")}</span>
          </div>
        ))}
      </div>
      <section className="flex flex-col gap-2 rounded-card border border-border bg-white p-4">
        <h2 className="text-sm font-bold">{t("Orders per month", "মাসভিত্তিক অর্ডার")}</h2>
        <ol className={`flex ${gap}`}>
          {bars.map((bar, index) => (
            <li key={bar.key} title={`${month(bar.key)} ${number(bar.count)}`} className="flex min-w-0 flex-1 flex-col gap-2">
              <span className="flex h-[200px] items-end" aria-hidden>
                <span
                  className={`min-h-0.5 w-full rounded ${index === bars.length - 1 ? "bg-primary" : "bg-primary/25"}`}
                  style={{ height: `${(bar.count / highest) * 100}%` }}
                />
              </span>
              <span className="h-4 whitespace-nowrap text-xs text-muted" aria-hidden>{index % step === 0 && month(bar.key)}</span>
              <span className="sr-only">{month(bar.key)}: {number(bar.count)}</span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
