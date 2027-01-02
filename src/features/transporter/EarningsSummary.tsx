"use client";

import { useState } from "react";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton, SkeletonGroup } from "@/components/Skeleton";
import { PERIODS, periodRange } from "@/features/buyer/purchases";
import { Chips, Figure } from "@/features/farmer/AnalyticsParts";
import { readEarnings, type EarningsAnswer } from "@/features/transporter/earnings";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/money";
import { useApi } from "@/lib/useApi";

export function EarningsSummary() {
  const { t } = useLanguage();
  const [index, setIndex] = useState(1); // 30 days
  const [now] = useState(() => Date.now()); // the time when the page opened
  const period = PERIODS[index];
  // Without "to" the period ends now, so a delivery from today is counted.
  const { data, loading, error, reload } = useApi<EarningsAnswer>(`/transporters/me/earnings?from=${periodRange(period.key, now).from}`);
  const totals = data && readEarnings(data);

  return (
    <>
      <Chips
        label={t("Period", "সময়কাল")}
        options={PERIODS.map((item, value) => ({ value, label: t(item.en, item.bn) }))}
        value={index}
        onChange={setIndex}
      />
      {error && <ErrorState message={error} onRetry={reload} />}
      {loading && (
        <SkeletonGroup label={t("Loading earnings...", "আয় লোড হচ্ছে...")} className="grid grid-cols-2 gap-2">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </SkeletonGroup>
      )}
      {!loading && totals && (
        <div className="grid grid-cols-2 gap-2">
          <Figure
            label={t("Earnings", "আয়")}
            value={totals.earnings === null ? "—" : formatMoney(totals.earnings, { whole: Number.isInteger(totals.earnings) })}
            note={t(period.last.en, period.last.bn)}
          />
          <Figure label={t("Deliveries", "ডেলিভারি")} value={totals.completed ?? "—"} note={t("completed", "সম্পন্ন")} />
        </div>
      )}
    </>
  );
}
